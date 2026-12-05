![Seneca](http://senecajs.org/files/assets/seneca-logo.png)
> A [Seneca.js](http://senecajs.org) plugin

# @seneca/cache

[![npm version](https://img.shields.io/npm/v/@seneca/cache.svg)](https://npmjs.com/package/@seneca/cache)
[![build](https://github.com/senecajs/seneca-cache/actions/workflows/build.yml/badge.svg)](https://github.com/senecajs/seneca-cache/actions/workflows/build.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/senecajs/seneca-cache/badge.svg)](https://snyk.io/test/github/senecajs/seneca-cache)
[![Coverage Status](https://coveralls.io/repos/github/senecajs/seneca-cache/badge.svg?branch=master)](https://coveralls.io/github/senecajs/seneca-cache?branch=master)
[![DeepScan grade](https://deepscan.io/api/teams/5016/projects/12815/branches/203961/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=5016&pid=12815&bid=203961)

| ![Voxgig](https://www.voxgig.com/res/img/vgt01r.png) | This open source module is sponsored and supported by [Voxgig](https://www.voxgig.com). |
|---|---|

## Install

```
npm install seneca@^4 @seneca/cache
```

Version 5 of this plugin needs Seneca 4 and Node.js 24 or later. Seneca 3
users stay on `@seneca/cache@4`.
### Quick example

This code snippet sets a value and then retrieves it.

```
var seneca = require('seneca')();
seneca.use('@seneca/cache');

seneca.ready(function(err) {
  seneca.act({role: 'cache', cmd: 'set', key: 'k1', val: 'v1'}, function(err) {
    seneca.act({role: 'cache', cmd: 'get', key: 'k1'}, function(err, out) {
      console.log('value = ' + out.value)
    });
  });
});
```
<!--START:options-->

## Quick Example

```
require('seneca')()
  .use('@seneca/cache')
```
## More Examples

See [test/](test/) for usage examples.

## Motivation

This module is a plugin for the [Seneca framework](http://senecajs.org). It provides a set of common caching actions (`get`, `set` etc.), backed by [lru-cache](https://github.com/isaacs/node-lru-cache).
It also exposes some lru-cache specific actions (`peek`, `has`, `keys`, `values`, `reset`).

By moving cache operations into Seneca, you can change your cache implementation or business rules at a later point.
For example, you might decide to send certain kinds of keys to a different cache mechanism, such as redis.

## Support

If you're using this module and need help, you can:

- Post a [github issue](https://github.com/senecajs/seneca-cache/issues)
- Tweet to [@senecajs](http://twitter.com/senecajs)
- Ask on the [Gitter](https://gitter.im/senecajs/seneca)


## API

### Options

* `micro.expiry` : number <i><small>11111</small></i>
* `lrucache.max` : number <i><small>9999</small></i>
* `lrucache.maxAge` : number <i><small>3600000</small></i>
* `lrucache.length` : function <i><small>n => n.length</small></i>

Set plugin options when loading with:
```
seneca.use('@seneca/cache', { name: value, ... })

```
<small>Note: <code>foo.bar</code> in the list above means 
<code>{ foo: { bar: ... } }</code></small> 

<!--END:options-->

<!--START:action-list-->

### Action Patterns

* [role:cache,cmd:add](#-rolecachecmdadd-)
* [role:cache,cmd:clear](#-rolecachecmdclear-)
* [role:cache,cmd:decr](#-rolecachecmddecr-)
* [role:cache,cmd:delete](#-rolecachecmddelete-)
* [role:cache,cmd:get](#-rolecachecmdget-)
* [role:cache,cmd:incr](#-rolecachecmdincr-)
* [role:cache,cmd:micro](#-rolecachecmdmicro-)
* [role:cache,cmd:micro,get:stats](#-rolecachecmdmicrogetstats-)
* [role:cache,cmd:set](#-rolecachecmdset-)
* [role:cache,get:native](#-rolecachegetnative-)
* [role:lrucache,cmd:has](#-rolelrucachecmdhas-)
* [role:lrucache,cmd:keys](#-rolelrucachecmdkeys-)
* [role:lrucache,cmd:peek](#-rolelrucachecmdpeek-)
* [role:lrucache,cmd:reset](#-rolelrucachecmdreset-)
* [role:lrucache,cmd:values](#-rolelrucachecmdvalues-)

<!--END:action-list-->

<!--START:action-desc-->

### Action Descriptions

### &laquo; `role:cache,cmd:add` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:clear` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:decr` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:delete` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:get` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:incr` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:micro` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:micro,get:stats` &raquo;

No description provided.

----------
### &laquo; `role:cache,cmd:set` &raquo;

No description provided.

----------
### &laquo; `role:cache,get:native` &raquo;

No description provided.

----------
### &laquo; `role:lrucache,cmd:has` &raquo;

No description provided.

----------
### &laquo; `role:lrucache,cmd:keys` &raquo;

No description provided.

----------
### &laquo; `role:lrucache,cmd:peek` &raquo;

No description provided.

----------
### &laquo; `role:lrucache,cmd:reset` &raquo;

No description provided.

----------
### &laquo; `role:lrucache,cmd:values` &raquo;

No description provided.

----------

<!--END:action-desc-->

### Common Cache API

Seneca has a common caching API with the following actions:

   * `role:cache, cmd:set` store a value - _key_ and _val_ arguments required
   * `role:cache, cmd:get` retreive a value - _key_ argument is required
   * `role:cache, cmd:add` store a value, only if the key does not exist - _key_ and _val_ arguments required
   * `role:cache, cmd:delete` delete a value - _key_ argument is required, no error if key does not exist
   * `role:cache, cmd:incr` increment a value - _key_ and _val_ (integer) arguments required
   * `role:cache, cmd:decr` decrement a value - _key_ and _val_ (integer) arguments required

All caching plugins, including this one, implement this action API.

### Options

You can use any of the options of [lru-cache](https://github.com/isaacs/node-lru-cache) version 6 in the `lrucache` option. It is passed to lru-cache as it is, so options that are not listed above are accepted too:

```
seneca.use('@seneca/cache', {
  lrucache: {
    max: 1000,
    maxAge: 1000 * 60 * 60,
    length: function(n) {return n.length}
  }
});
```
## Contributing

The [Senecajs org][] encourages open participation. If you feel you
can help in any way, be it with documentation, examples, extra
testing, or new features please get in touch.

### Running tests

The tests run on the Node.js test runner (`node:test`) with
`node:assert/strict`, on Node.js 24 or later (`.nvmrc` selects 24), with
a coverage threshold of 100% of lines and branches:

```
npm run test
```

## Background

Implements the Common Cache API for Seneca.

[MIT]: ./LICENSE
[Seneca.js]: https://www.npmjs.com/package/seneca
[Senecajs org]: https://github.com/senecajs/
