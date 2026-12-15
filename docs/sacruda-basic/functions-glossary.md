# Functions glossary

Sacruda BASIC functions are tools that give some kind of value. This page explains which functions there are, and how they can be used. For more information about functions themselves, and how you can use them in your program, take a look at the [Programmer guide](./programmer-guide.md), especially [§3.11](./programmer-guide.md#311-how-functions-work).

Function names aren't case sensitive; `env("X")`, `ENV("X")` and `Env("X")` are the same.

| Function                                           | Gives back                                  |
| -------------------------------------------------- | ------------------------------------------- |
| [`ENV(name)`](#the-env-function)                   | An environment variable.                    |
| [`FSREAD(path)`](#the-fsread-function)             | The contents of a file.                     |
| [`GETPROC(pid)`](#the-getproc-function)            | A running process.                          |
| [`HTTP(request)`](#the-http-function)              | The response to an HTTP request.            |
| [`HTTPREQUEST(method, url)`](#the-httprequest-function) | A request object for `HTTP()`.         |
| [`INPUT(prompt, hidden)`](#the-input-function)     | What the user typed.                        |
| [`INVOKE(object, method, ...)`](#the-invoke-function) | The result of a method call.             |
| [`KEYS(object)`](#the-keys-function)               | The keys of an object.                      |
| [`KMOD(id)`](#the-kmod-function)                   | A kernel module.                            |
| [`MATH(expression)`](#the-math-function)           | The result of a calculation.                |
| [`NOW()`](#the-now-function)                       | The current time.                           |
| [`PREF()`](#the-pref-function)                     | The user's preferences.                     |
| [`TYPEOF(value)`](#the-typeof-function)            | The type of a value.                        |
| [`UUID()`](#the-uuid-function)                     | A random UUID.                              |

## The ENV function

With `ENV(name)`, you can get any environment variable of a given name. Names aren't case sensitive. A variable that doesn't exist gives an empty string, and objects are given back as JSON. For example:

```basic
var user = env("CURRENTUSER")

print "Hello, $user"
```

Running this code will print "Hello, (username)" to the console.

For more information, go to section §3.1 of the programmer guide, we talk about `ENV()` there.

## The FSREAD function

With `FSREAD(path)`, you can read a file's content and put it into a variable. Relative paths start at the folder the Terminal is in; a path with a drive letter works from anywhere. For example, to read the list of installed user applications, one could use this code:

```basic
var apps = fsread("U:/System/Config/DistribSvc/InstalledPackages.json")

print "You have $apps[LEN] third-party applications installed"
```

Running this gives the following result:

```text
You have 20 third-party applications installed.
```

If the file holds valid JSON, the variable becomes that array or object. Any other file gives you its text. A file that doesn't exist stops the program with `File not found`.

## The GETPROC function

`GETPROC(pid)` gives you the running process with that PID, or an empty string if there is none. What you get is a live reference to the process itself: read its properties with `{...}` and call its methods with [`INVOKE()`](#the-invoke-function).

```basic
var proc = getproc(1234)

if $proc then print "PID $proc{pid} is alive\n"
```

## The HTTP function

`HTTP(request)` sends an HTTP request and gives back the response body. The request is an object with these keys:

| Key              | Required | Description                                                                             |
| ---------------- | -------- | --------------------------------------------------------------------------------------- |
| `method`         | yes      | The HTTP method, such as `GET` or `POST`.                                               |
| `url`            | yes      | The full URL.                                                                           |
| `responseType`   |          | How the response is read, such as `json` or `text`.                                     |
| `auth`           |          | Sent as the `Authorization` header, for example `Bearer abc123`.                        |
| `body`           |          | The data to send.                                                                       |
| `bodyIsFormData` |          | Set to `true` to send `body` as form data.                                              |

JSON responses become arrays and objects, which you can read with `[]` and `{}`. An invalid URL stops the program with `HTTP: invalid URL`, and a request that fails with `HTTP: call failed catastrophically: ...`. Because Sacruda runs in your browser, the browser's usual rules (CORS) apply.

The easiest way to build the request is with [`HTTPREQUEST()`](#the-httprequest-function):

```basic
var req = httprequest("GET", "https://api.example.com/items")
var req{responseType} = "json"

var items = http($req)

print "Got $items[len] items\n"
```

You can also write the object out yourself:

```basic
var res = http({"method": "GET", "url": "https://api.example.com/status", "responseType": "text"})
```

## The HTTPREQUEST function

`HTTPREQUEST(method, url)` gives you a request object that holds the method and URL, ready to be passed to [`HTTP()`](#the-http-function). Add the other options to it with `VAR req{key} = ...`. An invalid URL stops the program with `HTTP: invalid URL`.

```basic
var req = httprequest("POST", "https://api.example.com/items")
var req{auth} = "Bearer abc123"
var req{body} = {"name": "Widget"}
var req{responseType} = "json"

var created = http($req)
```

## The INPUT function

`INPUT(prompt, hidden)` prints a new line, shows the prompt, and waits for the user to type a line, which it gives back. If `hidden` is `true`, what the user types isn't shown, which is meant for passwords.

```basic
var name = input("What is your name? ")
var secret = input("Password: ", true)
```

- Always give a prompt. Use `""` for none: calling `INPUT()` without arguments shows the prompt `undefined`.
- The prompt can contain [escape sequences](./programmer-guide.md#29-strings-and-escape-sequences) like `\n`.
- Like any value that's put in a variable, an answer that looks like a number, a boolean, an array or an object is converted: typing `42` gives you the number 42.

## The INVOKE function

`INVOKE(object, method, arguments...)` calls a method on an object and gives back the result. The object is usually something from [`GETPROC()`](#the-getproc-function) or [`KMOD()`](#the-kmod-function); everything after the method name is passed to the method as arguments. Asynchronous methods are waited for. A method that doesn't return anything gives an empty string, and objects that are returned are references.

```basic
var proc = getproc($pid)
invoke($proc, "killSelf")
```

It stops the program with an error if the first argument isn't an object (`INVOKE() needs a ref as its first argument`), if the method name isn't text, if the method doesn't exist (`INVOKE() on non-function 'x'`), or if the method itself throws, in which case you get the message of that error. The methods `constructor`, `__proto__`, `prototype` and everything that all objects inherit (like `toString` and `hasOwnProperty`) are blocked (`INVOKE() can't call 'x'`).

## The KEYS function

`KEYS(object)` gives back an array with the keys of an object. Put it in a variable to use it as an array:

```basic
var user = {"name": "Ada", "age": 36}
var fields = keys($user)

print "$fields[len] fields, the first one is $fields[0]\n"
```

## The KMOD function

`KMOD(id)` gives you the kernel module with that ID (for example `soundbus` or `env`) as an object, to use with [`INVOKE()`](#the-invoke-function). An ID that doesn't exist gives an empty result.

This is powerful, so it's switched off unless the preference `globalSettings.basicAllowKmods` is on. Without it, the program stops with `KMOD: no permission`.

```basic
var bus = kmod("soundbus")
invoke($bus, "playSound", "arcos.click")
```

## The MATH function

`MATH(expression)` calculates an expression and gives back the result. It's powered by [math.js](https://mathjs.org/docs/expressions/syntax.html), so it understands far more than the basics: `+ - * / ^ %`, parentheses, constants like `pi`, functions like `sqrt()`, `round()`, `floor()`, `random()`, `min()`, `max()`, `sin()`, `log()` and `bin()`, and even units (`5 cm to inch`). Variables are filled in before the calculation happens.

```basic
var radius = 3

print "Area: math(pi * $radius ^ 2)\n"

var next = math($radius + 1)
var biggest = math(max(4, 9, 2))
```

An empty expression stops the program with `MATH() needs an expression`, and an invalid one with `MATH(): ` followed by what math.js said. Dividing by zero gives `Infinity`.

For more information, go to section §3.2 of the programmer guide, we talk about `MATH()` there.

## The NOW function

`NOW()` gives back the current time as the number of milliseconds since 1 January 1970. Subtract two values to time something.

```basic
sub work
  print "Working...\n"
endsub

var start = now()
gosub work

print "Took math(now() - $start) ms\n"
```

## The PREF function

`PREF()` gives you a snapshot of the current user's preferences as an object. Reading it doesn't change anything; use `SETPREF` (§3.9 of the programmer guide) to change a preference.

```basic
var prefs = pref()

print "Kmods allowed: $prefs{globalSettings.basicAllowKmods}\n"
```

## The TYPEOF function

`TYPEOF(value)` gives back the type of a value as text: `string`, `number`, `boolean` or `object`. Arrays, objects and `null` are all `object`.

```basic
var n = 5
var s = "5"

print "typeof($n) typeof($s)\n"
```

This prints `number string`.

## The UUID function

`UUID()` gives back a new random UUID, such as `3b241101-e2bb-4255-8caf-4136c566a962`.

```basic
var id = uuid()
```
