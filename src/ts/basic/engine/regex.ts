const FUNCTION_NEST_DEPTH = 10;

function functionArgs(depth: number): string {
  let level = `(?:"(?:[^"\\\\]|\\\\.)*"|[^()"])*`;

  for (let i = 0; i < depth; i++) {
    level = `(?:"(?:[^"\\\\]|\\\\.)*"|[^()"]|\\(${level}\\))*`;
  }

  return level;
}

export const REGEXES = {
  STRING: /"(?<str>(?:[^"\\]|\\.)*)"/gm,
  FUNCTION: new RegExp(`\\b(?<name>[a-zA-Z]+)\\((?<val>${functionArgs(FUNCTION_NEST_DEPTH)})\\)`, "gm"),
  IF: /^(?<not>NOT |)(?<expr>(?:"[^"]*"|[^"])+?) THEN($| (?<inline>.+))/i,
  DUALEXPR: /(?<left>.+) (?<mode>[A-Za-z]+) (?<right>.+)/,
  WHILE: /^(?<not>NOT |)(?<expr>(?:"[^"]*"|[^"])+?) DO($| (?<inline>.+))/i,
  VARGET: /\$(?<name>[A-Za-z]{1,6})(?:\[(?<idx>[0-9\-]+|\+|\$[A-Za-z]{1,6}|len)\]|\{(?<hierarchy>[a-zA-Z\_\.0-9\$]+)\}|)/gi,
  VARSET:
    /^(?<key>[A-Za-z]{1,6})(?:\[(?<idx>[0-9\-]+|\+|\$[A-Za-z]{1,6}|len)\]|\{(?<hierarchy>[a-zA-Z\_\.0-9\$]+)\}|) = (?<value>.+|)/i,
  REFFULL: /^\<\&(?<id>[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12})\>$/,
  REF: /\<\&(?<id>[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12})\>/g,
  INTERACTIVE_LINE: /^(?<ln>\d+)(?<code>.+)$/g,
};

export const VARGET_FULL = new RegExp(`^(?:${REGEXES.VARGET.source})$`, "i");
export const VARGET_STICKY = new RegExp(REGEXES.VARGET.source, "iy");
