/* Copyright (c) 2012-2026 Richard Rodger, Seamus D'Arcy, and other contributors, MIT License */
'use strict'

const { describe, it, mock } = require('node:test')
const assert = require('node:assert/strict')

const Micro = require('../lib/micro')
const Seneca = require('seneca')
const Plugin = require('..')

describe('micro', function () {
  it('happy', async () => {
    // Mock setTimeout and Date, with the clock starting at 0.
    mock.timers.enable({ apis: ['setTimeout', 'Date'] })

    return new Promise((r, j) => {
      var log = []
      // expiry is from first reply
      var m0 = new Micro({ expiry: 20 })

      // initial, will be called
      m0.submit(
        function a0(cb) {
          log.push('a')
          setTimeout(() => cb(0, 1, 2, 3), 20)
        },
        function cb0(...res) {
          log.push('ar' + Date.now())
          //console.log('m0 res 1', res, m0)
          assert.deepEqual(res, [0, 1, 2, 3])
          assert.partialDeepStrictEqual(m0, {
            _expiry: 20,
            _running: false,
          })
          assert.deepEqual(m0._res, [0, 1, 2, 3])
          // cb1,cb2 waiting
          assert.equal(m0._que.map((f) => f.name).join(','), 'cb1,cb2')
        }
      )

      //console.log('m0 A', m0)
      assert.partialDeepStrictEqual(m0, {
        _expiry: 20,
        _res: null,
        _running: true, // a0 running
      })

      // cb0 still waiting
      assert.equal(m0._que.map((f) => f.name).join(','), 'cb0')

      setTimeout(() => {
        assert.partialDeepStrictEqual(m0, {
          _expiry: 20,
          _res: null,
          _running: true, // a0 still running
        })
      }, 10)

      m0.submit(
        function a1(cb) {
          // should not be called
          log.push('b')
          assert.fail()
        },
        function cb1(...res) {
          log.push('br' + Date.now())
          assert.equal(Date.now(), 20) // called immediately after cb0
          //console.log('m0 res cb1', res, m0)
          assert.deepEqual(res, [0, 1, 2, 3])
          assert.partialDeepStrictEqual(m0, {
            _expiry: 20,
            _running: false, // false as can only be called after running complete
          })
          assert.deepEqual(m0._res, [0, 1, 2, 3])
          // cb2 next
          assert.equal(m0._que.map((f) => f.name).join(','), 'cb2')
        }
      )

      //console.log('m0 B', m0)
      assert.partialDeepStrictEqual(m0, {
        _expiry: 20,
        _res: null,
        _running: true, // a0 running
      })

      // cb0 still waiting, cb1 now also waiting
      assert.equal(m0._que.map((f) => f.name).join(','), 'cb0,cb1')

      // within wait period of first call
      setTimeout(() => {
        m0.submit(
          function a2(cb) {
            // should not be called
            log.push('c')
            assert.fail()
          },
          function cb2(...res) {
            log.push('cr' + Date.now())
            // console.log('m0 res cb2', res, m0)
            assert.deepEqual(res, [0, 1, 2, 3])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [0, 1, 2, 3])
            assert.equal(m0._que.map((f) => f.name).join(','), '')
          }
        )
      }, 10)

      // after wait period of first call, but before expiry
      setTimeout(() => {
        m0.submit(
          function a3(cb) {
            // should not be called
            log.push('d')
            assert.fail()
          },
          function cb3(...res) {
            log.push('dr' + Date.now())
            // console.log('m0 res cb2', res, m0)
            assert.deepEqual(res, [0, 1, 2, 3])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [0, 1, 2, 3])
            assert.equal(m0._que.map((f) => f.name).join(','), '')
          }
        )
      }, 30)

      // after expiry
      setTimeout(() => {
        m0.submit(
          function a4(cb) {
            // should be called
            log.push('e')
            setTimeout(() => cb(4, 5, 6, 7), 20)
          },
          function cb4(...res) {
            log.push('er' + Date.now())
            // console.log('m0 res cb2', res, m0)
            assert.deepEqual(res, [4, 5, 6, 7])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [4, 5, 6, 7])
            assert.equal(m0._que.map((f) => f.name).join(','), 'cb5')
          }
        )

        m0.submit(
          function a5(cb) {
            // should not be called
            log.push('f')
            assert.fail()
          },
          function cb5(...res) {
            log.push('fr' + Date.now())
            assert.deepEqual(res, [4, 5, 6, 7])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [4, 5, 6, 7])
            // cb2 next
            assert.equal(m0._que.map((f) => f.name).join(','), '')
          }
        )
      }, 50)

      // after expiry, again
      setTimeout(() => {
        m0.submit(
          function a6(cb) {
            // should be called
            log.push('g')
            setTimeout(() => cb(), 20)
          },
          function cb6(...res) {
            log.push('gr' + Date.now())
            assert.deepEqual(res, [])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [])
            assert.equal(m0._que.map((f) => f.name).join(','), 'cb7')
          }
        )

        m0.submit(
          function a7(cb) {
            // should not be called
            log.push('h')
            assert.fail()
          },
          function cb7(...res) {
            log.push('hr' + Date.now())
            assert.deepEqual(res, [])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [])
            assert.equal(m0._que.map((f) => f.name).join(','), '')
          }
        )
      }, 90)

      // explicit nulls
      setTimeout(() => {
        m0.submit(
          function a8(cb) {
            // should be called
            log.push('i')
            setTimeout(() => cb(null, null), 20)
          },
          function cb8(...res) {
            log.push('ir' + Date.now())
            assert.deepEqual(res, [null, null])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [null, null])
            assert.equal(m0._que.map((f) => f.name).join(','), 'cb9')
          }
        )

        m0.submit(
          function a9(cb) {
            // should not be called
            log.push('j')
            assert.fail()
          },
          function cb9(...res) {
            log.push('ij' + Date.now())
            assert.deepEqual(res, [null, null])
            assert.partialDeepStrictEqual(m0, {
              _expiry: 20,
              _running: false, // false as can only be called after running complete
            })
            assert.deepEqual(m0._res, [null, null])
            assert.equal(m0._que.map((f) => f.name).join(','), '')
          }
        )
      }, 130)

      setTimeout(() => {
        assert.equal(
          log.join(','),
          'a,ar20,br20,cr20,dr30,e,er70,fr70,g,gr110,hr110,i,ir150,ij150'
        )

        assert.deepEqual(m0.stats(), { hit: 6, miss: 4, live: 1 })

        r()
      }, 999)

      // Run the timers in order, one millisecond at a time, so that
      // Date.now() in each callback is the time the timer was due.
      try {
        for (var t = 0; t < 999; t++) {
          mock.timers.tick(1)
        }
      } finally {
        mock.timers.reset()
      }
    })
  })

  it('action', async () => {
    var si = make_seneca()

    var aC = 0

    si.message('a:1', async function a1(msg) {
      return { a: 1, d: Date.now(), c: aC++ }
    })

    var a1def = si.find('a:1')

    var m0 = await si.post('role:cache,cmd:micro', {
      pin: 'a:1',
      pins: 'ignored',
      expiry: 10,
    })
    // Pins given as strings are parsed into objects with a null prototype.
    assert.deepEqual(m0.pins, [nullproto({ a: 1 })])

    // The micro-cache wraps the original action, which becomes its prior.
    var wrapdef = si.find('a:1')
    assert.notEqual(wrapdef.id, a1def.id)
    assert.equal(wrapdef.priorpath, a1def.id + ';')

    var a1o0 = await si.post('a:1')
    //console.log(a1o0)
    assert.partialDeepStrictEqual(a1o0, { a: 1, c: 0 })

    var a1o1 = await si.post('a:1')
    //console.log('AAA',a1o1)
    assert.partialDeepStrictEqual(a1o1, { a: 1, c: 0 })
    assert.equal(typeof a1o1.mc$, 'string')

    setTimeout(async () => {
      var a1o2 = await si.post('a:1')
      // console.log(a1o1)
      assert.partialDeepStrictEqual(a1o2, { a: 1, c: 1 }) // did not cache
      assert.ok(a1o2.d - a1o1.d > 20)
    }, 30)

    var m1 = await si.post('role:cache,cmd:micro', {
      pins: 'b:1;c:2',
    })
    assert.deepEqual(m1.pins, [nullproto({ b: 1 }), nullproto({ c: 2 })])

    var m2 = await si.post('role:cache,cmd:micro', {
      pin: [{ d: 1 }, { e: 2 }],
    })
    assert.deepEqual(m2.pins, [{ d: 1 }, { e: 2 }])

    var m3 = await si.post('role:cache,cmd:micro', {
      pins: { f: 2 },
    })
    assert.deepEqual(m3.pins, [{ f: 2 }])

    return new Promise((r) =>
      setTimeout(async () => {
        var stats = await si.post('role:cache,cmd:micro,get:stats')

        // console.log(stats)
        assert.deepEqual(stats[0], {
          pin: 'a:1',
          hit: 1,
          miss: 2,
          live: 1,
          total: 3,
          hr: 0.3333333333333333,
          lr: 0.3333333333333333,
        })

        await si.close()
        r()
      }, 222)
    )
  })
})

function make_seneca() {
  return Seneca({ legacy: false }).test().use(Plugin)
}

function nullproto(obj) {
  return Object.assign(Object.create(null), obj)
}
