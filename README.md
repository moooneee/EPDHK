# Sample Widget Library

### Requirements

- NodeJS v6.11.3 TLS (or higher)
- NPM 5.3.0 (or higher)
- Grunt task runner

### Install

Unzip the file `sample-library.zip`

```
unzip sample-library.zip
```

Install the Grunt task runner:

```
npm install -g grunt-cli
```

Install the NPM package dependencies:

```
npm install
```

_Note: The following commands must be running in your terminal/console._

### Usage

#### Build a sample widget

Use the following Grunt task to builds any of the sample widgets in the library:

```
grunt --build="hello-world"
```

The widget will be build the `hello-world` widget in a folder called: `bundle`.

#### Import a sample widget

After you have build the `hello-world` widget, you can navigate to the `bundle` folder and import the `hello-world.json` configuration file using the Widget Manager in the Workspaces Administrator UI.

_Note: The `hello-world.json` is located in the `bundle/hello-world/` folder._

#### Import Sample Library

To import all the widgets in the sample library you will have to import the `library.json` file inside the `bundle` folder using the Widget Manager in the Workspaces Administrator UI. This will import all widgets in bulk.

### ES6 TO ES5 JavaScript Conversion

Since certain widgets may be written in ES6 syntax such as the `agent-web-component` example.
We use the `grunt-babel` as part of the `--build` task to transpile ES6 to ES5 code.

> See: https://github.com/babel/grunt-babel
