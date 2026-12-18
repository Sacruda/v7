# Programmer guide

The Sacruda flavour of BASIC is a love letter to the simple yet powerful programming language from the 80s, used by millions. It takes the concept of BASIC and applies a spin of its own to it. It's different and new, while still keeping the low barrier to entry that made all of those BASIC flavours from back in the day so intuitive and enjoyable to use.

I'll walk you through the language, starting at your very first `print` and ending at subroutines and HTTP requests. Every keyword and function is covered, and the [reference](#4-reference) at the end puts everything in one place for when you just need a reminder. If you'd rather look up a single function, the [Functions glossary](./functions-glossary.md) is the place to be.

> [!NOTE]
> The language is growing. Every new version of Sacruda adds new functionality, so these sections may change when a new version releases.

## Table of contents

1. [Getting started](#1-getting-started)
   * 1.1. [Running BASIC code](#11-running-basic-code)
   * 1.2. [Writing your first BASIC program](#12-writing-your-first-basic-program)
   * 1.3. [Interactive mode](#13-interactive-mode)
2. [The basics of BASIC](#2-the-basics-of-basic)
   * 2.1. [Talking and listening](#21-talking-and-listening)
   * 2.2. [If this, then that](#22-if-this-then-that)
     * 2.2.1. [The kinds of conditions](#221-the-kinds-of-conditions)
   * 2.3. [While this, do that](#23-while-this-do-that)
   * 2.4. [Variables](#24-variables)
   * 2.5. [Playing a Sacruda sound](#25-playing-a-sacruda-sound)
   * 2.6. [Errors](#26-errors)
   * 2.7. [STOP!](#27-stop)
   * 2.8. [Comments, case and layout](#28-comments-case-and-layout)
   * 2.9. [Strings and escape sequences](#29-strings-and-escape-sequences)
3. [Advanced BASIC](#3-advanced-basic)
   * 3.1. [Environment variables](#31-environment-variables)
   * 3.2. [Mathematics](#32-mathematics)
   * 3.3. [Arrays](#33-arrays)
   * 3.4. [Objects](#34-objects)
   * 3.5. [Subroutines](#35-subroutines)
   * 3.6. [Reading files](#36-reading-files)
   * 3.7. [Talking to the internet](#37-talking-to-the-internet)
   * 3.8. [Processes](#38-processes)
   * 3.9. [Preferences](#39-preferences)
   * 3.10. [How functions work](#310-how-functions-work)
4. [Reference](#4-reference)
   * 4.1. [Keywords](#41-keywords)
   * 4.2. [Built-in variables](#42-built-in-variables)
   * 4.3. [Error messages](#43-error-messages)
   * 4.4. [Things to look out for](#44-things-to-look-out-for)

## 1. Getting started

To write code for Sacruda BASIC, you really only need a `.bas` file and one of our text editors. Cod is the obvious choice, and it even highlights BASIC for you, but browser support varies and it has a few bugs. Either way, create a new `.bas` file somewhere and open it in your text editor. It's handy to keep your BASIC files in a folder on the Desktop so that you can easily navigate there in the Terminal. Oh right, the Terminal.

### 1.1. Running BASIC code

To run a BASIC file, you'll want to use the Sacruda Terminal. Open a new Terminal instance, navigate to the folder in which your BASIC file is located, then type `basic <filename>` to run it. Press `Ctrl+C` at any time to stop a running program.

There are also a few flags you can give the `basic` command to change how it behaves. Here they are:

| Flag              | Default | Description                                                                                                                                                                      |
| ----------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--slowdown=<ms>` | `10`    | The amount of milliseconds BASIC waits before every line of code. `--slowdown=0` runs as fast as possible.                                                                       |
| `--debug`         |         | Shows the verbose output of the interpreter (every line, variable lookup and jump), in red. Use it when BASIC does something unexpected that isn't listed in this documentation. |

You can pair the two to read the debug output without having to read as fast as the Flash:

```bash
# In the Sacruda terminal
$ basic hello.bas --slowdown=200 --debug
```

> [!TIP]
> The default slowdown is there to make Sacruda BASIC represent the flavours of old, but it also means a program runs at 100 lines per second at most. For more complex scripts, it may be favourable to use `--slowdown=0` to speed it up.

### 1.2. Writing your first BASIC program

Let's start with hello world, the de facto standard for learning a new programming language. In your BASIC file, enter the following code:

```basic
print "hello, world!"
```

When you run the file using the method described in §1.1, you should see the following in your terminal:

```text
user: U:/Home/Desktop $ basic hello.bas

hello, world!

user: U:/Home/Desktop $
```

And just like that, you've written your very first lines of BASIC code. Congratulations! Now, let's kick it up a notch.

> [!IMPORTANT]
> `print` never adds a new line to the end of what it prints. The `basic` command ends the line for you once the program is done, which is why the example above looks tidy. As soon as you print more than once, finish your text with `\n` (see §2.9), otherwise everything ends up on one line.

### 1.3. Interactive mode

If you're feeling nostalgic, there's another way to write BASIC. Run `basic` without a file name and you'll get a classic BASIC prompt instead:

```text
user: U:/Home/Desktop $ basic
READY.
```

In interactive mode you can do two things:

* **Type a statement**, and it is executed right away. Variables you create stay around until you leave.
* **Type a numbered line** (`10 print "hi\n"`) to store it in the program. Lines are ordered by their number, so leave gaps (10, 20, 30...) to make room for lines you want to add later. Typing a number that's already in use replaces that line.

A handful of builtin commands manage the stored program. Type them in lowercase, on their own:

| Command | Description                                                                          |
| ------- | ------------------------------------------------------------------------------------ |
| `list`  | Prints the stored program, line by line.                                             |
| `run`   | Runs the stored program (without slowdown). It doesn't see your immediate variables. |
| `new`   | Throws away the stored program.                                                      |
| `exit`  | Leaves interactive mode.                                                             |

```text
READY.
10 var n = 3
20 while $n gt 0 do
30   print "$n...\n"
40   var n = math($n - 1)
50 endwhile
60 print "Liftoff!\n"
run
3...
2...
1...
Liftoff!
```

`Ctrl+C` while a program is running prints `BREAK IN <line>` and stops it.

> [!WARNING]
> Interactive mode is unfinished. Statements typed directly have to fit on one line, so block `if`, `sub` and `while ... endwhile` only work inside a stored program, and error messages inside a stored program refer to its position in the listing instead of your line number.

## 2. The basics of BASIC

Now we're going to cover several of the basic principles of Sacruda BASIC.

### 2.1. Talking and listening

We've already looked at how you can talk to the user using the `PRINT` keyword. But instead of having a one-sided conversation, maybe we should ask the user something. This can be done using the `INPUT()` function (**not** a keyword!). Functions are built-in utilities you can call to get some value back. We can use the `INPUT` function to ask the user something, and store what they answered in a variable:

```basic
var name = input("What is your name? ")

print "Hello, $name!\n"
```

Running this code will result in the following:

```text
user: U:/Home/Desktop $ basic hello.bas

What is your name? John Smith
Hello, John Smith!

user: U:/Home/Desktop $
```

With this code, we've created a variable called "name" and put what the user entered into it. Then, we echoed that value in the `print` keyword by putting a dollar sign in front of the variable name. Don't worry about that for now, §2.4 talks more about variables.

A few important things apply with `PRINT`:

* It prints the strings you put in quotes, separated by a space, which means that if the line contains any quotes, everything outside of them is ignored. `print "Hello " $name` prints `Hello ` instead of e.g. `Hello John`.
* If the line has no quotes at all, the whole line is printed. That means `print 42`, `print math($a * $b)` and `print $name` all work.
* Variables (`$name`) and function calls (`math(1+1)`) inside the text are replaced by their value. Arrays and objects are printed as JSON.
* A `print` on its own prints nothing. For an empty line, use `print "\n"`.

`INPUT()` prints a new line, shows your prompt, and waits for the user to press Enter. A second argument that is `true` hides what the user types, which is meant for passwords, like `input("Password: ", true)`. Always give a prompt, and use `""` for none. A call without any arguments shows the prompt `undefined`.

### 2.2. If this, then that

With the `IF` keyword, you can have the program run some code if a condition is met. For example, let's check if the user actually entered their name:

```basic
var name = input("What is your name? ")

if $name eq "" then
  print "You didn't enter your name :(\n"
  gostart
endif

print "Hello, $name!\n"
```

In the above code, we're asking the user for their name, after which we check if the name is equal to (`eq`) an empty string. If it is, we use the `GOSTART` keyword to go back to the start of the program (see §2.7), which in this case once again asks the user for their name. Running the code gives us the following result:

```text
user: U:/Home/Desktop $ basic hello.bas

What is your name?
You didn't enter your name :(
What is your name? John Smith
Hello, John Smith!

user: U:/Home/Desktop $
```

You can use the `NOT` modifier to invert the condition of an `IF` keyword. For example:

```basic
if not "hello" eq "world" then
  print "Hello!"
endif
```

In this example, `Hello!` will be echoed because the condition was inverted.

`IF` has an inline form too, which runs a single command and doesn't need an `ENDIF`. The command can be anything, even another `IF`:

```basic
if $name eq "" then print "No name given\n"
if not $name eq "" then print "Hi $name\n"
```

There is no `ELSE`, I'm afraid. Instead, you'll have to use a second `IF NOT`. Blocks can be nested, and every block `IF` (a line that ends in `THEN`) needs its own `ENDIF`. Forget one, and the program stops with `Expected ENDIF`.

If you leave the comparison out, the value itself is checked. These are **false**: `false`, `0`, `null` and an empty string. Everything else is true.

```basic
var ready = true
if $ready then print "Go!\n"
```

#### 2.2.1. The kinds of conditions

There are several types of conditions that you can use in keywords like `WHILE` and `IF`. Here's a list of them:

| Condition | Meaning                         |
| --------- | ------------------------------- |
| `A EQ B`  | Is A equal to B                 |
| `A NEQ B` | Is A not equal to B             |
| `A GT B`  | Is A greater than B             |
| `A LT B`  | Is A less than B                |
| `A GTE B` | Is A greater than or equal to B |
| `A LTE B` | Is A less than or equal to B    |

If you use a condition type that BASIC doesn't recognize, the program will stop with an error message (see §2.6).

Some details:

* The condition word needs a space on both sides, and isn't case sensitive.
* Both sides are filled in (variables and functions) and converted to their real type first. `"5" eq 5` and `5.0 eq 5` are both true.
* `GT`, `GTE`, `LT` and `LTE` compare as numbers when both sides are numbers (or text that looks like one), and alphabetically otherwise.
* `EQ` and `NEQ` use loose equality, like JavaScript's `==`.
* `NOT` only works at the very start of a condition.
* There is no `AND` or `OR`. Nest your `IF` statements instead.

> [!WARNING]
> Symbols like `==`, `!=`, `>` and `<` are **not** conditions. However, `if $a > 5 then` doesn't cause an error. BASIC just sees the text `5 > 5` and decides it's true.

### 2.3. While this, do that

The `WHILE` keyword is very similar to `IF`, in that it also uses conditions (see §2.2.1). However, it is different in that the `WHILE` keyword will keep executing what's inside it for as long as the condition is met. That does mean that the `WHILE` keyword will loop infinitely if the condition is never false. Let's write a new program:

```basic
var start = 0
var end = 10

while $start neq $end do
  print "start = $start\n"
  var start = math($start + 1)
endwhile

print "\nThe loop ended!\n"
```

In this program, we're comparing the variable `start` to `end`. As long as `start` is not equal to `end` (`neq`), we're printing the value of `start`, and then using the `MATH()` function to increase `start` by one. Finally, when the loop has ended, we tell the user that the loop ended.

Running this code gives the following result:

```text
user: U:/Home/Desktop $ basic hello.bas

start = 0
start = 1
start = 2
start = 3
start = 4
start = 5
start = 6
start = 7
start = 8
start = 9

The loop ended!

user: U:/Home/Desktop $
```

Like `IF`, `WHILE` can be inverted with `NOT`, nested, and written inline, where it repeats a single command:

```basic
var done = false
while not $done do var done = true
```

There is no `FOR`, `BREAK` or `CONTINUE`. Count with a variable and `math()` like in the example above. A `STOP` statement can be used to break out of a `WHILE` loop and end the program (see §2.7).

> [!WARNING]
> Jumping out of a `WHILE` block with `GOSTART` isn't supported and behaves unpredictably. Put the exit in the loop condition, or use `STOP`.

### 2.4. Variables

A variable stores something like a number or a string. You can use variables to keep track of stuff while your application is running. Take the example of §2.1. In that section, we're putting a value into a variable named `name`. We're then using the `PRINT` keyword to echo the value of that variable to the user.

To set a variable, you can use the `VAR` keyword. If a variable with the specified name doesn't exist, a variable will be created. If it does already exist, its value will be replaced with the new value. Mind the spaces around the `=`, they are required. Let's take a look at the following example:

```basic
var a = 25

print "You have $a apples."
```

In the above example we're putting the value 25 into the variable `a`. We can then read back the contents of that variable by putting a dollar sign (`$`) in front of it. If you're trying to read a variable that doesn't exist, the program will exit with the error `No such variable <name>`. Once again, if you try to set a variable that already exists, the old value will be replaced with the new value:

```basic
var a = 25
var a = 200

print "You have $a apples."
```

In this example, the output will be `You have 200 apples.` because we're setting the same variable to a new value.

The rules for variable names:

* A name is 1 to 6 letters (`A-Z`). No digits, underscores or dashes.
* Names aren't case sensitive, so `$Name` and `$name` are the same variable.
* Because a name stops after six letters, `$username` is invalid, use something like `$user` instead.
* All variables are global. Subroutines (see §3.5) see and change the same variables as the main program.

The `VAR` keyword does its best to parse whatever you put into it into a native type. For example, the string `false` will become a boolean, the string `[1,2,3]` will become an array, `{}` will become a JSON object, etcetera. If the value can't be parsed to its native variant, it's kept as a string. `asdf` can't be turned into a number, so its type will stay string. These are the types:

| Type    | Written as                | Notes                                                                             |
| ------- | ------------------------- | --------------------------------------------------------------------------------- |
| string  | `"hello"` or just `hello` | Use quotes to force a string. `"5"` is the text 5, while `5` is a number.         |
| number  | `42`, `-3`, `3.14`, `1e3` | Same format as JSON. `.5`, `+5` and `007` are **not** numbers, they stay strings. |
| boolean | `true`, `false`           | Must be lowercase. `TRUE` is just a string, and a truthy one at that.             |
| null    | `null`                    | Must be lowercase.                                                                |
| array   | `[1, 2, 3]` or `@arr`     | See §3.3.                                                                         |
| object  | `{"name": "Ada"}`         | See §3.4.                                                                         |

A few more things to know about `VAR`:

* An empty string has to be written as `var empty = ""`. You have to provide a value.
* There are no arithmetic operators. `var c = $a + $b` stores the text `5 + 3`, so use `MATH()` (see §3.2) for calculations.
* There's no concatenation operator either. Instead, put the variables inside a string, like `var full = "$first $last"`.
* Nothing after the value is treated as a comment. `var x = 5 # five` stores the string `5 # five`.
* `var b = $a` keeps the type of `$a`. Copying an array makes an independent copy, but copying an object makes a second name for the **same** object (see §3.4).

There are also a few variables that Sacruda sets for you, such as `$mode` and `$build`. They are listed in §4.2.

### 2.5. Playing a Sacruda sound

With the `SOUNDBUS` keyword, you can play a Sacruda sound from the SoundBus kernel module. To view which sounds you can play, open the Terminal and type `soundbus list` as a command.

For example, to play the "Information" dialog sound, use the following code:

```basic
soundbus "arcos.dialog.info"
```

The sounds that come with Sacruda are:

| ID                     | Sound          |
| ---------------------- | -------------- |
| `arcos.click`          | Click          |
| `arcos.dialog.error`   | Error dialog   |
| `arcos.dialog.warning` | Warning dialog |
| `arcos.dialog.info`    | Info dialog    |
| `arcos.notification`   | Notification   |
| `arcos.system.logon`   | Logon          |
| `arcos.system.logoff`  | Logoff         |
| `arcos.mwomp`          | Mwomp          |

A sound that doesn't exist is ignored without an error, and nothing plays while Sacruda is in safe mode. As of right now, the `SOUNDBUS` keyword can only play sounds. You can't use it to load sounds into the kernel module or modify existing sounds. That may come in the future.

### 2.6. Errors

Errors in Sacruda BASIC tell you when something isn't working right. This may be an issue with Sacruda, or just with your code. For example, if you made a typo, you might get one of these:

```text
Error in test.bas:4:6 - Unknown expression 'nqe'

   ║
 4 ║  if $a nqe $b then
   ║        │
   ║        └─ Unknown expression 'nqe' (4:6)

  at if block (line 4)
  at engine [EXECUTE] (line 1)
```

In this case, the BASIC engine is telling you that the condition type `nqe` isn't valid. Instead, you probably meant to enter `neq` for "not equal". The first line holds the file name, line number and column of the problem, after which the problematic line is displayed. The stack trace is last, giving you an indication of where in the sequence the problem occurred.

You can also throw an error message yourself, which will be echoed to the console, after which the program is stopped. Consider the following code:

```basic
var num = input("Enter a number: ")

if typeof($num) neq "number" then
  error "You didn't specify a valid number!"
endif

var double = math($num * 2)

print "$num x 2 = $double"
```

This code works because the `VAR` keyword does its best to parse whatever you put into it into a native type (see §2.4). A number the user types becomes a real number, and anything else stays a string. In this program, entering an invalid number will cause the program to error:

```text
Enter a number: asda

Error in test.bas:4:7 - You didn't specify a valid number!

   ║
 4 ║  error "You didn't specify a valid number!"
   ║         │
   ║         └─ You didn't specify a valid number! (4:7)

  at if block (line 3)
  at engine [EXECUTE] (line 1)
```

While entering a valid number will allow the program to continue:

```text
Enter a number: 1

1 x 2 = 2
```

`ERROR` uses the first quoted string as its message, and fills in variables and functions. Every error, yours included, also stores its message in the `$err` variable, but since errors stop the program you'll hardly ever get to read it (see §4.2). A complete list of error messages is in §4.3.

### 2.7. STOP!

The `STOP` keyword is very similar to the `ERROR` keyword, in that it stops the program, the only difference being that it doesn't end violently with an error. Let's look at the following file:

```basic
print "hello"

stop

print " world"
```

Running this will only echo "hello" to the user, because the program is stopped right before "world" can be echoed. Let's run it:

```text
user: U:/Home/Desktop $ basic hello.bas

hello

user: U:/Home/Desktop $
```

As you can see, only the first half of our amazing message was echoed to the user. Such a cliffhanger, wouldn't you agree? A program also ends by itself when it runs out of lines.

Its opposite is `GOSTART`, which jumps back to the first line of the program. All variables keep their values, so combine it with `IF` or `STOP`, or the program will run forever (until you press `Ctrl+C`):

```basic
var line = input("Say something (or quit): ")
if $line eq "quit" then stop
print "You said: $line\n"
gostart
```

### 2.8. Comments, case and layout

* A line that starts with `#` is a comment. Comments can't be placed _after_ a line of code, they always take up an entire line.
* One statement per line. There's no way to continue a statement on the next line, or to fit two on one line.
* Indentation and blank lines are ignored, so indent your blocks. All tab and carriage return characters are stripped from the source, **including those inside strings**. Use `\t` to get a tab in your output.
* Keywords, variable names, function names, subroutine names and condition words aren't case sensitive, so `print`, `Print` and `PRINT` are the same thing. Text inside strings and the keys of objects are case sensitive.
* A line that isn't a keyword but contains a function call is run as that function call (see §3.10).
* A line whose first word starts with `end` and isn't a keyword (`ENDIF`, `ENDWHILE`, and also `ENDLESS`) is ignored. That's how block endings work.

```basic
# Everything below is the same
print "hi\n"
PRINT "hi\n"
   Print "hi\n"
```

### 2.9. Strings and escape sequences

Strings are written between double quotes. To put a double quote inside a string, escape it with a backslash, like `"She said \"hi\""`.

Variables (`$name`) and function calls (`math(1+1)`) inside a string are replaced by their value. There is no way to escape a `$`. `"$abc"` always means the variable `abc` (and errors if it doesn't exist). A `$` that isn't followed by a letter, like in `"$5"`, is left alone. Function names are only replaced if the function exists, so `"(see below)"` is safe.

These escape sequences are turned into the real thing when text is written to the terminal, which goes for `PRINT` and for the prompt of `INPUT()`:

| Sequence | Result             |
| -------- | ------------------ |
| `\n`     | New line           |
| `\r`     | Carriage return    |
| `\t`     | Tab                |
| `\b`     | Backspace          |
| `\f`     | Form feed          |
| `\0`     | Null character     |
| `\\`     | A single backslash |

## 3. Advanced BASIC

Now we're getting into the weeds. Subroutines, environment variables, file reading, you name it. Let's start simple: environment variables!

### 3.1. Environment variables

Sacruda has several environment variables that tell processes and applications about important information. Everything from which PID the User Daemon is running on to what your name is, is in the environment variables. These variables are kept safe and sound in a kernel module known as `env`. We can use the `ENV()` function to get the value of an environment variable. For example, to get the current user's username, let's use the following code:

```basic
var name = env("CURRENTUSER")

print "Hello, $name!"
```

Running this code gives us the following result:

```text
user: U:/Home/Desktop $ basic hello.bas

Hello, user!

user: U:/Home/Desktop $
```

Names aren't case sensitive, and a variable that doesn't exist gives an empty string.

### 3.2. Mathematics

You may have seen the `MATH()` function be used throughout this guide. The `MATH()` function is a very powerful tool that can be used to do all kinds of fun things. It's powered by [math.js](https://mathjs.org/docs/expressions/syntax.html), a very useful library that neatly integrates into Sacruda BASIC. Here are a few examples of what you can do with the `MATH()` function:

#### a. Random number generator

```basic
var num = math(floor(random() * 10))
var guess = -1

print "I've generated a random number between 0 and 10. What is it?\n"

while $guess neq $num do
  if $guess neq -1 then
    print "\nWrong! Try again..."
  endif

  var guess = INPUT("Your guess: ")
endwhile

print "\nCorrect! Well done."
```

First, we're using the `MATH()` function with `random()` to generate a random number between 0 and 1, which we then multiply by 10, after which we use `floor()` to round the value, removing the decimals.

Then, we're looping endlessly until the user's guess matches the number that we've generated. In this loop, if the user has guessed something, so if the variable no longer holds the default value of -1, we print that their guess was wrong before once again asking them for their guess.

Finally, after the loop, we echo to the user that they've successfully guessed the number.

Running this code will give you the following result:

```text
user: U:/Home/Desktop $ basic guess.bas

I've generated a random number between 0 and 10. What is it?

Your guess: 5
Wrong! Try again...
Your guess: 3
Wrong! Try again...
Your guess: 9
Wrong! Try again...
Your guess: 8
Correct! Well done.

user: U:/Home/Desktop $
```

#### b. Plugging variables in

We can also neatly plug Sacruda BASIC variables into the `MATH()` function, just like any other function. These are turned into their real values before they're sent off to math.js to actually perform the calculation. Take the following example:

```basic
var a = 10
var b = 5

print math($a * $b)
```

This will echo a value of 50 to the user. You can use `MATH()` inside a string too (`print "Total: math($a * $b)\n"`), and even nest it, like `math(math($a * $b) / 2)`.

#### c. Binary!

You can also print regular numbers as binary to the console using the `bin()` function:

```basic
print math(bin(15))
```

This will echo a value of `0b1111` to the user.

#### d. And more

math.js understands far more than this, including `+ - * / ^ %`, parentheses, constants like `pi`, functions like `sqrt()`, `round()`, `min()`, `max()`, `sin()` and `log()`, and even units (`5 cm to inch`). `MATH()` always uses math.js syntax. Dividing by zero gives `Infinity` rather than an error, but an expression that math.js can't read stops the program with `MATH(): ` followed by what math.js said.

### 3.3. Arrays

An array is an ordered list of values. Create one with `@arr` (an empty array) or an array literal:

```basic
var fruit = @arr
var fruit[+] = "apple"
var fruit[+] = "pear"

var nums = [10, 20, 30]
```

You get an array back from some functions as well. All the ways to work with them:

| Syntax                            | What it does                                                         |
| --------------------------------- | -------------------------------------------------------------------- |
| `var arr = @arr`                  | Create an empty array (or empty an existing one).                    |
| `var arr = [1, 2]`                | Create an array from a literal, or from a function that returns one. |
| `var arr[+] = value`              | Add `value` to the end.                                              |
| `var arr[2] = value`              | Set the element at index 2. The first index is 0.                    |
| `var arr[-1] = value`             | A negative index counts from the end, so `-1` is the last element.      |
| `var arr[$i] = value`             | The index can be a variable.                                         |
| `var arr[2] = @del`               | Remove the element at index 2. The elements after it shift down.     |
| `$arr[2]`, `$arr[-1]`, `$arr[$i]` | Read an element.                                                     |
| `$arr[len]`                       | The number of elements.                                              |
| `$arr`                            | The whole array, as JSON text such as `[1,2,3]`.                     |

Let's loop over an array:

```basic
var i = 0

while $i lt $nums[len] do
  print "nums[$i] = $nums[$i]\n"
  var i = math($i + 1)
endwhile
```

Things to know:

* An index is a whole number, a variable, `+` (when setting) or `len` (when reading). You can't calculate inside the brackets, instead you'll have to perform the calculation with `MATH()` into a variable first.
* Reading an index that doesn't exist gives the text `undefined`.
* A name is either a variable or an array, never both. `var fruit = 5` fails when `fruit` is an array (`An array with this name already exists.`), and `var x = @arr` fails when `x` is a plain variable.
* Elements can be anything, including objects and other arrays.

### 3.4. Objects

An object is a collection of named values, written as JSON. If you've ever worked with JavaScript, you'll feel right at home. Put `{path}` after the variable name to reach into it. A path is a series of keys separated by dots, and numbers pick elements from arrays. Let's look at an example:

```basic
var user = {"name": "Ada", "langs": ["BASIC", "C"], "address": {"city": "London"}}

print "$user{name} lives in $user{address.city}\n"
print "Favourite language: $user{langs.0}\n"

var user{address.city} = "Paris"
var user{address.zip} = "75001"
var user{langs.1} = "Rust"
var user{name} = @del

print "$user\n"
```

| Syntax                 | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `var obj = {"a": 1}`   | Create an object from a literal.                                  |
| `var obj{a.b} = value` | Set a value. Objects that are missing along the path are created. |
| `var obj{a.b} = @del`  | Delete a key.                                                     |
| `$obj{a.b}`            | Read a value. A path that doesn't exist reads as `null`.          |
| `$obj`                 | The whole object, as JSON text.                                   |

* Keys can hold letters, digits and underscores, and are case sensitive.
* A key can also be a variable, like `$obj{$key}` or `$obj{address.$field}`.
* The keys `__proto__`, `constructor` and `prototype` are refused with `Invalid hierarchy`.
* Inside an object or array literal, variables and functions are filled in and strings are escaped for you, so `var user = {"name": $name, "note": "hi $name"}` is valid JSON even when the name contains a quote.
* A variable that holds JSON text, such as `var raw = "{\"a\": 1}"`, can also be used as an object.

#### References

Objects are stored **by reference**, not by value. Two variables can point at the same object, and a change through one shows up through the other:

```basic
var a = {"n": 1}
var b = $a
var b{n} = 2

# a and b are the same object, so $a{n} is 2 now
print "$a{n}\n"
```

Objects (and other things that can't be turned into text, like the process you get from `GETPROC()`) are represented behind the scenes by a placeholder that looks like `<&3b241101-e2bb-4255-8caf-4136c566a962>`. You'll rarely see it as `PRINT` replaces references with their stringified counterparts, and functions receive the real thing. If you do spot one in your output, you probably printed something that can't be turned into text, or we messed up.

### 3.5. Subroutines

Ever find yourself writing the same few lines over and over? A subroutine is a named block of code that you can call from anywhere with `GOSUB`, so you only have to write it once.

```basic
sub greet
  print "Hello, $who!\n"
endsub

var who = "Ada"
gosub greet

var who = "Grace"
gosub greet
```

* A `SUB` block is skipped when the program runs over it. It only runs when it's called, and `ENDSUB` takes it back to the line after the `GOSUB`.
* **A subroutine must be defined before it is called.** Subroutines are registered when the program reaches the `SUB` line, so put them at the top of your file. Calling one that hasn't been reached yet gives `SUB <name>?`.
* Subroutines have no parameters and no return value. Communicate through variables.
* Subroutines can call other subroutines, and themselves, so watch out for infinite recursion.
* Names aren't case sensitive and are everything after `SUB` or `GOSUB`, so keep them to one word.
* `ENDSUB` outside of a `GOSUB` gives `ENDSUB without subroutine`, and a `SUB` without `ENDSUB` gives `Expected ENDSUB`.

### 3.6. Reading files

`FSREAD()` reads a file and gives you its contents. Relative paths start at the folder your Terminal is in. A path with a drive letter, like `U:/...`, works from anywhere.

```basic
var notes = fsread("notes.txt")
print "$notes\n"
```

If the file holds valid JSON, `VAR` parses it for you, so JSON files can be read like arrays and objects:

```basic
var apps = fsread("U:/System/Config/DistribSvc/InstalledPackages.json")

print "You have $apps[len] third-party applications installed\n"
```

A file that doesn't exist stops the program with `File not found`.

### 3.7. Talking to the internet

`HTTP()` sends an HTTP request and gives you the response. The easiest way to build a request is with `HTTPREQUEST()`, which makes a request object holding a method and a URL. You can then add more details to it, like you would with any other object (see §3.4), and pass it to `HTTP()`:

```basic
var req = httprequest("GET", "https://api.example.com/users/1")
var req{responseType} = "json"

var user = http($req)

print "Name: $user{name}\n"
print "All fields: $user\n"
```

Sending data and logging in works the same way:

```basic
var req = httprequest("POST", "https://api.example.com/items")
var req{auth} = "Bearer abc123"
var req{body} = {"name": "Widget"}
var req{responseType} = "json"

var created = http($req)
```

JSON responses become arrays and objects you can read with `[]` and `{}`. All of the options are in the [Functions glossary](./functions-glossary.md#the-http-function). Because Sacruda runs in your browser, the browser's usual rules (CORS) apply. This means that a server has to allow Sacruda to call it.

### 3.8. Processes

Everything that runs in Sacruda is a process with a PID, and BASIC can talk to them. `GETPROC()` gives you a live reference to a running process, `INVOKE()` calls a method on it, and `KILL` ends it. Here's a program that does all three:

```basic
var pid = input("PID: ")
var proc = getproc($pid)

if not $proc then
  print "That process doesn't exist.\n"
  stop
endif

print "Found PID $proc{pid}\n"
kill $pid
```

`KILL` takes a PID (a number or a variable). A missing or invalid PID stops the program with `PID is required for KILL`. If the kill itself fails (the process doesn't exist, is critical to Sacruda, needs elevation...), the program keeps running and `$err` is set to the reason. Note that `$err` doesn't exist until an error has happened, so check with `GETPROC()` first like above, rather than reading `$err` after every `KILL`.

`INVOKE()` can call any method on a process, or on any other object you've got hold of. It can be used as a statement on its own line:

```basic
var proc = getproc(1234)
invoke($proc, "killSelf")
```

### 3.9. Preferences

`PREF()` gives you a snapshot of the current user's preferences as an object, and `SETPREF` changes one. `SETPREF` needs both the path and the value in quotes. The path uses dots to dig through the preferences.

```basic
var prefs = pref()
print "Theme: $prefs{desktop.theme}\n"

setpref "desktop.theme" "light"
```

Variables in the path and the value are filled in, and functions in the value are run. Objects along the path that don't exist are created. A missing path gives `No hierarchy found. Did you wrap it in a string?`, anything other than one path and one value gives `SETPREF takes exactly one value`.

> [!CAUTION]
> `SETPREF` always stores its value as **text**. `setpref "some.flag" "false"` stores the text `false`, which counts as true wherever text is checked for truth. A setting that needs a real boolean or number can't be set properly with `SETPREF`.

### 3.10. How functions work

A function call is a name followed by arguments in parentheses, like `math(1 + 2)`. Function names are made of letters only and aren't case sensitive. A call can show up anywhere a `$variable` can, such as in a string, on the right side of a `VAR`, in an `IF` or `WHILE` condition, or inside another function's arguments.

```basic
var sum = math(1 + 2)
print "Result: math(10 / 4)\n"
if now() gt 0 then print "Time exists\n"
var half = math(math(6 * 7) / 2)
```

* Arguments are separated by commas. Commas inside strings, `()`, `[]` and `{}` don't count.
* An argument is read like a `VAR` value (see §2.4). Numbers, `true`, `false`, `null` and JSON are turned into their real type, and anything else is text. A lone `$variable` is passed on as it is, so objects arrive as objects.
* A name is only a function call if the function exists. `hello(world)` is left alone.
* A call on a line of its own is fine too, which is handy for functions that do something rather than give something back, such as `invoke($proc, "killSelf")`.
* What a function gives back is put in its place as text. Objects become JSON, and "nothing" becomes an empty string. When that result is assigned with `VAR`, it's parsed to a native type again.
* `INPUT()` answers are parsed too. Typing `42` gives you the number 42, and typing `true` gives you a boolean.

The full list is in the [Functions glossary](./functions-glossary.md).

## 4. Reference

### 4.1. Keywords

Here's every keyword, all in one place. Just like everything else in Sacruda BASIC, keywords aren't case sensitive.

| Keyword                      | Description                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `VAR name = value`           | Set a variable (see §2.4). Also `VAR name[index] = value` (see §3.3) and `VAR name{path} = value` (see §3.4). |
| `PRINT text`                 | Write text to the terminal, without a new line (see §2.1).                                                    |
| `IF condition THEN`          | Run the lines up to `ENDIF` if the condition holds (see §2.2).                                                |
| `IF condition THEN command`  | Run a single command if the condition holds.                                                                  |
| `ENDIF`                      | Ends an `IF` block.                                                                                           |
| `WHILE condition DO`         | Repeat the lines up to `ENDWHILE` while the condition holds (see §2.3).                                       |
| `WHILE condition DO command` | Repeat a single command while the condition holds.                                                            |
| `ENDWHILE`                   | Ends a `WHILE` block.                                                                                         |
| `STOP`                       | End the program (see §2.7).                                                                                   |
| `GOSTART`                    | Jump back to the first line (see §2.7).                                                                       |
| `ERROR "message"`            | Stop the program with an error (see §2.6).                                                                    |
| `SOUNDBUS "id"`              | Play a sound (see §2.5).                                                                                      |
| `SUB name`                   | Start defining a subroutine (see §3.5).                                                                       |
| `ENDSUB`                     | End a subroutine and return to the caller.                                                                    |
| `GOSUB name`                 | Call a subroutine.                                                                                            |
| `KILL pid`                   | Kill a process (see §3.8).                                                                                    |
| `SETPREF "path" "value"`     | Change a preference (see §3.9).                                                                               |

`ENDIF` and `ENDWHILE` aren't keywords in the strict sense. Any unknown line that starts with `end` is ignored (see §2.8). `THEN`, `DO`, `NOT` and the condition words (`EQ`, `NEQ`, `GT`, `GTE`, `LT`, `LTE`) are part of the statements they live in. `@arr` and `@del` are special values for `VAR`.

### 4.2. Built-in variables

These can be read like any other variable.

| Variable | Contents                                                                                                                                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `$mode`  | The mode this copy of Sacruda runs in (`release` unless the server says otherwise).                                                                                                                                      |
| `$build` | The build of Sacruda, normally a git hash. `unknown` if it can't be determined.                                                                                                                                          |
| `$err`   | The message of the last error. Most errors stop the program, so you'll see it after a failed `KILL`, or in interactive mode. |

### 4.3. Error messages

When something goes wrong, you'll want to know what it means. All of these errors stop the program, except for a failed `KILL`, which only sets `$err`.

| Message                                               | Cause                                                                        |
| ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| `unknown command X`                                   | The first word of a line isn't a keyword and the line has no function call.  |
| `Syntax error in IF` / `WHILE` / `VAR`                | The statement doesn't fit its pattern (a missing `THEN` or `DO`, no `=`...). |
| `Expected ENDIF` / `ENDWHILE` / `ENDSUB`              | A block was opened and never closed.                                         |
| `No such variable X`                                  | Reading a variable that doesn't exist.                                       |
| `No such array X`                                     | Reading or writing an array that doesn't exist.                              |
| `A variable with this name already exists.`           | Creating an array with the name of a variable.                               |
| `An array with this name already exists.`             | Creating a variable with the name of an array.                               |
| `Invalid array index`                                 | An empty array index.                                                        |
| `Addition index is invalid on an array getter`        | Reading `$arr[+]`. `+` only works when setting.                              |
| `Variable not found or not an object`                 | Using `{...}` on something that isn't an object.                             |
| `Invalid hierarchy`                                   | A path using `__proto__`, `constructor` or `prototype`.                      |
| `Invalid ref`                                         | A reference to an object that no longer exists.                              |
| `SUB X?`                                              | `GOSUB` to a subroutine that doesn't exist, or hasn't been reached yet.      |
| `ENDSUB without subroutine`                           | `ENDSUB` outside of a `GOSUB`.                                               |
| `Unknown expression 'X'`                              | A condition word that isn't one of the six (see §2.2.1).                     |
| `PID is required for KILL`                            | `KILL` without a valid PID.                                                  |
| `No hierarchy found. Did you wrap it in a string?`    | `SETPREF` without a quoted path.                                             |
| `SETPREF takes exactly one value`                     | `SETPREF` without exactly one path and one value.                            |
| `File not found`                                      | `FSREAD()` of a file that doesn't exist.                                     |
| `HTTP: invalid URL`                                   | `HTTP()` or `HTTPREQUEST()` with a bad URL.                                  |
| `HTTP: call failed catastrophically: ...`             | The HTTP request failed.                                                     |
| `MATH() needs an expression` / `MATH(): ...`          | An empty or invalid `MATH()` expression.                                     |
| `INVOKE() needs a ref as its first argument`          | `INVOKE()` on something that isn't an object.                                |
| `INVOKE() needs a method name as its second argument` | `INVOKE()` with a method name that isn't text.                               |
| `INVOKE() can't call 'X'`                             | `INVOKE()` of a blocked method.                                              |
| `INVOKE() on non-function 'X'`                        | `INVOKE()` of something that isn't a method.                                 |
| _Your own message_                                    | `ERROR "..."`.                                                               |

### 4.4. Things to look out for

Sacruda BASIC has a few quirks that trip people up. Take a quick look through this list before you file a bug report:

* `PRINT` doesn't add a new line. End with `\n`.
* `print "Hello " $name` drops `$name`. Everything has to be inside the quotes, like `print "Hello $name"`.
* Variable names are at most 6 letters, without digits.
* `=` needs a space on both sides. `var x=5` is a syntax error.
* Use `EQ`, `NEQ`, `GT`, `GTE`, `LT` and `LTE`. `==` and `>` and friends silently count as true. There is no `AND`, `OR` or `ELSE`.
* There are no arithmetic operators (use `MATH()`) and no concatenation operator (use `"$a$b"`).
* A `SUB` has to run before its `GOSUB`, so define your subroutines at the top.
* `true`, `false` and `null` have to be lowercase.
* Comments need a line of their own.
* Tab characters are removed from the source, even inside strings.
* `$` followed by a letter inside a string is always a variable. There's no escape.
* `var b = $a` shares objects instead of copying them.
* `INPUT()` needs a prompt (`input("")` for none).
* `SETPREF` stores text, not booleans or numbers.
* A program runs at 10ms per line unless you pass `--slowdown=0`.
* A line starting with `end` that isn't a real keyword is ignored without a warning.
