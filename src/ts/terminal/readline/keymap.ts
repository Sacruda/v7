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
export enum InputType {
  Text,
  AltEnter,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Delete,
  Backspace,
  CtrlA,
  CtrlC,
  CtrlD,
  CtrlE,
  CtrlK,
  CtrlL,
  CtrlQ,
  CtrlS,
  CtrlU,
  End,
  Enter,
  Home,
  ShiftEnter,
  UnsupportedControlChar,
  UnsupportedEscape,
}

export interface Input {
  inputType: InputType;
  data: string[];
}

function ssFinal(final: string): InputType {
  switch (final) {
    case "A":
      return InputType.ArrowUp;
    case "B":
      return InputType.ArrowDown;
    case "C":
      return InputType.ArrowRight;
    case "D":
      return InputType.ArrowLeft;
    case "F":
      return InputType.End;
    case "H":
      return InputType.Home;
    default:
      return InputType.UnsupportedEscape;
  }
}

export function parseInput(data: string): Input[] {
  return Array.from(splitInput(data));
}

function* splitInput(data: string) {
  let text = [];

  const it = data[Symbol.iterator]();
  for (let next = it.next(); !next.done; next = it.next()) {
    const c = next.value;

    if (c.length > 1) {
      text.push(c);
      continue;
    }

    const val = c.charCodeAt(0);
    if (text.length > 0 && (val < 0x20 || val === 0x7f)) {
      yield {
        inputType: InputType.Text,
        data: text,
      };
      text = [];
    }

    if (val === 0x1b) {
      const seq2 = it.next();
      if (seq2.done) {
        // A lone Escape: nothing to insert
        yield { inputType: InputType.UnsupportedEscape, data: ["\x1b"] };
        continue;
      }

      // Console
      let inputType = InputType.UnsupportedEscape;
      if (seq2.value === "O") {
        // SS3 (application cursor mode): ESC O <final>
        const seq3 = it.next();
        if (seq3.done) {
          yield { inputType, data: ["\x1b", "O"] };
          continue;
        }
        yield { inputType: ssFinal(seq3.value), data: ["\x1b", "O", seq3.value] };
        continue;
      }
      if (seq2.value !== "[") {
        switch (seq2.value) {
          case "\r":
            inputType = InputType.AltEnter;
            break;
        }
        yield {
          inputType,
          data: ["\x1b", seq2.value],
        };
        continue;
      }

      // CSI: ESC [ <params 0x30-0x3f>* <intermediates 0x20-0x2f>* <final 0x40-0x7e>
      // The whole sequence is consumed, so modified keys (e.g. ESC[1;5C for
      // Ctrl+Right) can't leak their trailing characters into the line.
      let params = "";
      let final: string | undefined;
      let n = it.next();
      if (!n.done && n.value === "\r") {
        // ESC [ CR, legacy Alt+Enter
        yield { inputType: InputType.AltEnter, data: ["\x1b", "[", "\r"] };
        continue;
      }
      for (; !n.done; n = it.next()) {
        const code = n.value.charCodeAt(0);
        if (n.value.length === 1 && code >= 0x40 && code <= 0x7e) {
          final = n.value;
          break;
        }
        params += n.value;
      }
      if (final === undefined) {
        return;
      }

      const data = ["\x1b", "[", params, final];
      const modified = params.includes(";");

      if (final === "~") {
        switch (params) {
          case "3":
            inputType = InputType.Delete;
            break;
          case "1":
          case "7":
            inputType = InputType.Home;
            break;
          case "4":
          case "8":
            inputType = InputType.End;
            break;
        }
      } else if (!modified) {
        inputType = ssFinal(final);
      }
      yield { inputType, data };
      continue;
    }

    if (val < 0x20 || val === 0x7f) {
      let inputType = InputType.UnsupportedControlChar;
      switch (val) {
        case 0x1:
          inputType = InputType.CtrlA;
          break;
        case 0x3:
          inputType = InputType.CtrlC;
          break;
        case 0x4:
          inputType = InputType.CtrlD;
          break;
        case 0x5:
          inputType = InputType.CtrlE;
          break;
        case 0xb:
          inputType = InputType.CtrlK;
          break;
        case 0x11:
          inputType = InputType.CtrlQ;
          break;
        case 0x13:
          inputType = InputType.CtrlS;
          break;
        case 0x15:
          inputType = InputType.CtrlU;
          break;
        case 0xd:
          inputType = InputType.Enter;
          break;
        case 0x7f:
          inputType = InputType.Backspace;
          break;
        case 0xc:
          inputType = InputType.CtrlL;
          break;
      }
      yield {
        inputType,
        data: [c],
      };
      continue;
    }

    // else this is text
    text.push(c);
  }

  if (text.length > 0) {
    yield {
      inputType: InputType.Text,
      data: text,
    };
  }
}
