/**
 * strtok/xterm-readline 1.1.2
 *
 * a library for building command-line interfaces with XtermJS
 *
 * Ported to Sacruda by Izaak Kuipers on March 23rd 2025.
 *
 * ORIGINAL REPOSITORY: https://github.com/strtok/xterm-readline
 * COMMIT: cdb0940c98a4bad9388f9a44f8917fb00df2423c
 *
 * All rights belong to their respective authors.
 *
 * © IzKuipers 2025
 */
import type { IArcTerminal } from "$interfaces/IArcTerminal";
import { Stack } from "$ts/env";
import { Process } from "$ts/kernel/mods/stack/process/instance";
import { type IDisposable, type ITerminalAddon, Terminal } from "@xterm/xterm";
import { type Highlighter, IdentityHighlighter } from "./highlight";
import { History } from "./history";
import { type Input, InputType, parseInput } from "./keymap";
import { State } from "./state";
import { type Output, Tty } from "./tty";

interface ActiveRead {
  prompt: string;
  resolve: (input: string) => void;
  reject: (e: unknown) => void;
  conceiled: boolean;
  saveHistory: boolean;
}

type CheckHandler = (text: string) => boolean;
type CtrlCHandler = () => void | boolean | Promise<void | boolean>;
type PauseHandler = (resume: boolean) => void;

export class Readline extends Process implements ITerminalAddon {
  private term: Terminal | undefined;
  private highlighter: Highlighter = new IdentityHighlighter();
  private history: History | undefined;
  private activeRead: ActiveRead | undefined;
  private disposables: IDisposable[] = [];
  private watermark = 0;
  private highWatermark = 10000;
  private lowWatermark = 1000;
  private highWater = false;
  public state: State | undefined;
  private checkHandler: CheckHandler = () => true;
  private ctrlCHandler: CtrlCHandler | undefined;
  private readToken = 0;
  private spawning = false;
  private pendingKeys: Input[] = [];
  public terminal: IArcTerminal | undefined;

  private pauseHandler: PauseHandler = (resume: boolean) => {
    return;
  };

  constructor(pid: number, parentPid: number, terminal?: IArcTerminal) {
    super(pid, parentPid);
    this.terminal = terminal;
    this.name = "Readline";

    this.setSource(__SOURCE__);
  }

  async start() {
    this.history = await Stack.spawn(History, undefined, this.terminal?.daemon?.userInfo?._id, this.pid, 50, this.terminal);
    this.history?.restore();
  }

  /**
   * Activate this addon - this function is called by xterm's
   * loadAddon().
   *
   * @param term - The terminal this readline is attached to.
   */
  public activate(term: Terminal): void {
    this.term = term;
    this.disposables.push(this.term.onData(this.readData.bind(this)));
    this.term.attachCustomKeyEventHandler(this.handleKeyEvent.bind(this));
  }

  /**
   * Dispose
   *
   */
  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }

  /**
   * Manually append a line to the top of the readline's history.
   *
   * @param text - The text to append to history.
   */
  public appendHistory(text: string) {
    this.history?.append(text);
  }

  /**
   * Set the highlighter handler for this readline. This is used to
   * create custom highlighting functionality (e.g. for syntax highlighting
   * or bracket matching).
   *
   * @param highlighter - A handler to handle all highlight callbacks.
   */
  public setHighlighter(highlighter: Highlighter) {
    this.highlighter = highlighter;
  }

  /**
   * Set the check callback. This callback is used by readline to determine if input
   * requires additiona lines when the user presses 'enter'.
   *
   * @param fn - A function (string) -> boolean that should return true if the input
   *             is complete, and false if a line (\n) should be added to the input.
   */
  public setCheckHandler(fn: CheckHandler) {
    this.checkHandler = fn;
  }

  /**
   * Set the ctrl-c handler. This function will be called if ctrl-c is encountered
   * between readline reads. This may be used in circumstances where input from the
   * user may result in a long running task that can be cancelled.
   *
   * @param fn - The ctrl-c handler.
   */
  public setCtrlCHandler(fn?: CtrlCHandler) {
    this.ctrlCHandler = fn;
  }

  /**
   * Set the callback to be called when the user presses ctrl-s/ctrl-q.
   *
   * @param fn - The pause handler
   */
  public setPauseHandler(fn: PauseHandler) {
    this.pauseHandler = fn;
  }

  /**
   * writeReady() may be used to implement basic output flow control. This function
   * will return false if the writes to the terminal initiated by Readline have
   * reached a highwater mark.
   *
   * @returns true if this terminal is accepting more input.
   */
  public writeReady(): boolean {
    return !this.highWater;
  }

  /**
   * Write text to the terminal.
   *
   * @param text - The text to write to the terminal.
   */
  public write(text: string) {
    text = text.replace(/\r?\n/g, "\r\n");
    const outputLength = text.length;
    this.watermark += outputLength;
    if (this.watermark > this.highWatermark) {
      this.highWater = true;
    }
    if (this.term) {
      this.term.write(text, () => {
        this.watermark = Math.max(this.watermark - outputLength, 0);
        if (this.highWater && this.watermark < this.lowWatermark) {
          this.highWater = false;
        }
      });
    }
  }

  /**
   * Write text to the terminal.
   *
   * @param text - The text to write to the terminal
   */
  public print(text: string) {
    return this.write(text);
  }

  /**
   * Write text to the terminal and append with "\r\n".
   *
   * @param text - The text to write to the terminal./
   * @returns
   */
  public println(text: string) {
    return this.write(text + "\r\n");
  }

  /**
   * Obtain an output interface to this terminal.
   *
   * @returns Output
   */
  public output(): Output {
    return this;
  }

  /**
   * Obtain a tty interface to this terminal.
   *
   * @returns A tty
   */
  public tty(): Tty {
    if (this.term?.options?.tabStopWidth !== undefined) {
      return new Tty(this.term.cols, this.term.rows, this.term.options.tabStopWidth, this.output());
    } else {
      return new Tty(0, 0, 8, this.output());
    }
  }

  /**
   * Display the given prompt and wait for one line of input from the
   * terminal. The returned promise will be executed when a line has been
   * read from the terminal.
   *
   * @param prompt The prompt to use.
   * @returns A promise to be called when the input has been read.
   */
  public read(prompt: string, conceiled = false, saveHistory = true): Promise<string> {
    return new Promise(async (resolve, reject) => {
      if (this.term === undefined) {
        reject("addon is not active");
        return;
      }

      const previous = this.activeRead;
      const read: ActiveRead = { prompt, resolve, reject, conceiled, saveHistory };

      this.activeRead = read;
      previous?.resolve("");

      await this.respawnState(read, reject);
    });
  }

  private async respawnState(read: ActiveRead, reject?: (e: unknown) => void) {
    const token = ++this.readToken;

    this.state?.killSelf();
    this.state = undefined;
    this.history?.resetCursor();
    this.spawning = true;
    this.pendingKeys = [];

    const state = await Stack.spawn(
      State,
      undefined,
      this.terminal?.daemon?.userInfo?._id,
      this.pid,
      read.prompt,
      this.tty(),
      this.highlighter,
      read.saveHistory && !read.conceiled ? this.history : undefined,
      read.conceiled
    );

    if (token !== this.readToken) {
      state?.killSelf();
      return;
    }

    this.spawning = false;

    if (!state) {
      this.activeRead = undefined;
      this.pendingKeys = [];
      (reject ?? read.reject)("Failed to create the readline state");
      return;
    }

    this.state = state;
    this.state.refresh();

    const queued = this.pendingKeys;
    this.pendingKeys = [];
    for (const key of queued) await this.readKey(key);
  }

  private handleKeyEvent(event: KeyboardEvent): boolean {
    if (event.key === "Enter" && event.shiftKey) {
      if (event.type === "keydown") {
        this.readKey({
          inputType: InputType.ShiftEnter,
          data: ["\r"],
        });
      }
      return false;
    }
    return true;
  }

  private async readData(data: string) {
    const input = parseInput(data) || [];

    if (input.length > 1 || (input[0]?.inputType === InputType.Text && input[0]?.data?.length > 1)) {
      await this.readPaste(input);

      return;
    }

    await this.readKey(input[0]);
  }

  private async readPaste(input: Input[]) {
    const mappedInput = input.map((it) => {
      if (it.inputType === InputType.Enter) {
        return { inputType: InputType.Text, data: ["\n"] };
      }
      return it;
    });

    for (const it of mappedInput) {
      await this.readKey(it);
    }
  }

  private async readKey(input: Input) {
    if (!input) return;
    if (this.spawning) {
      this.pendingKeys.push(input);
      return;
    }
    if (this.activeRead === undefined) {
      switch (input.inputType) {
        case InputType.CtrlC:
          this.ctrlCHandler?.();
          break;
        case InputType.CtrlL:
          this.write("\x1b[H\x1b[2J");
          break;
      }
      return;
    }

    if (!this.state) return;

    switch (input.inputType) {
      case InputType.Text:
        this.state?.editInsert(input.data.join(""));
        break;
      case InputType.AltEnter:
      case InputType.ShiftEnter:
        this.state?.editInsert("\n");
        break;
      case InputType.Enter:
        if (this.checkHandler(this.state.buffer())) {
          this.state.moveCursorToEnd();
          this.term?.write("\r\n");
          if (!this.activeRead.conceiled && this.activeRead.saveHistory) this.history?.append(this.state.buffer());
          this.activeRead?.resolve(this.state.buffer());
          this.activeRead = undefined;
        } else {
          this.state.editInsert("\n");
        }
        break;
      case InputType.CtrlC: {
        const read = this.activeRead;
        const handler = this.ctrlCHandler;

        this.state.moveCursorToEnd();

        if (!handler) this.term?.write("^C\r\n");

        let interrupted = false;
        try {
          interrupted = (await handler?.()) === true;
        } catch {
          // silently error
        }

        if (this.activeRead !== read) break;

        if (interrupted) {
          this.activeRead = undefined;
          this.state?.killSelf();
          this.state = undefined;
          this.history?.resetCursor();
          read.resolve("");
        } else {
          await this.respawnState(read);
        }
        break;
      }
      case InputType.CtrlS:
        this.pauseHandler(false);
        break;
      case InputType.CtrlU:
        this.state.update("");
        break;
      case InputType.CtrlK:
        this.state.editDeleteEndOfLine();
        break;
      case InputType.CtrlQ:
        this.pauseHandler(true);
        break;
      case InputType.CtrlL:
        this.state.clearScreen();
        break;
      case InputType.Home:
      case InputType.CtrlA:
        this.state.moveCursorHome();
        break;
      case InputType.End:
      case InputType.CtrlE:
        this.state.moveCursorEnd();
        break;
      case InputType.Backspace:
        this.state.editBackspace(1);
        break;
      case InputType.Delete:
      case InputType.CtrlD:
        this.state.editDelete(1);
        break;
      case InputType.ArrowLeft:
        this.state.moveCursorBack(1);
        break;
      case InputType.ArrowRight:
        this.state.moveCursorForward(1);
        break;
      case InputType.ArrowUp:
        this.state.moveCursorUp(1);
        break;
      case InputType.ArrowDown:
        this.state.moveCursorDown(1);
        break;
      case InputType.UnsupportedControlChar:
      case InputType.UnsupportedEscape:
        break;
    }
  }
}
