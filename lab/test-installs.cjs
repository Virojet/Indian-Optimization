// Run the complete installer with a disposable origin, simulated time and a local Abacus stub.
"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const { chromium } = require(process.env.SCO_PLAYWRIGHT || "playwright");
const script = path.resolve(__dirname, "../Indian-Optimization.user.js");
const key = "ssIndianOptimization-install-counted";
const endpoint = "https://abacus.jasoncameron.dev/hit/virojet-indian-optimization/installs";
const origin = "https://fixture.invalid/";
const errors = [];
let passed = 0;

async function run() {
    try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
    const browser = await chromium.launch({
        headless: true, executablePath: process.env.SCO_BROWSER || undefined,
        args: ["--host-resolver-rules=MAP * ~NOTFOUND", "--mute-audio"]
    });
    async function test(label, fn) {
        const ctx = await browser.newContext({serviceWorkers:"block"});
        const hits = [], replies = [];
        await ctx.route("**/*", async route => {
            const req = route.request();
            if (req.url() === origin) return route.fulfill({contentType:"text/html", body:"<!doctype html><body>"});
            if (req.url() !== endpoint) return route.abort();
            const headers = await req.allHeaders();
            hits.push([req.method(), req.postData(), headers.cookie, headers.referer]);
            const status = replies.shift() ?? 200;
            if (!status) return route.abort();
            return route.fulfill({status, headers:{"Access-Control-Allow-Origin":"*"}, json:{value:201}});
        });
        await ctx.addCookies([{name:"probe",value:"never-send",url:endpoint,sameSite:"None",secure:true}]);
        async function open(setup) {
            const page = await ctx.newPage();
            page.on("pageerror", e => errors.push(e.message));
            await page.goto(origin);
            await page.evaluate(() => {
                // Hold only the install timer. Awaiting its callback also waits for the Web Lock.
                const later = window.setTimeout, cancel = window.clearTimeout;
                const timers = new Map();
                let id = -1;
                window.setTimeout = (fn, ms, ...args) => {
                    if (ms !== 8000) return later(fn, ms, ...args);
                    timers.set(--id, fn);
                    return id;
                };
                window.clearTimeout = token => timers.delete(token) || cancel(token);
                window.advance = async () => {
                    const queue = [...timers.values()];
                    timers.clear();
                    await Promise.all(queue.map(job => job()));
                    return queue.length;
                };
            });
            if (setup) await page.evaluate(setup);
            await page.addScriptTag({path:script});
            return {
                page,
                fire: () => page.evaluate(() => advance()),
                marker: () => page.evaluate(k => localStorage.getItem(k), key)
            };
        }
        try {
            await fn(open, hits, replies);
            for (const hit of hits) assert.deepEqual(hit, ["GET", null, undefined, undefined]);
            console.log("PASS", ++passed, label);
        } finally { await ctx.close(); }
    }
    try {
        await test("One delayed GET without cookies, referrer or body, even after Apply and duplicate injection", async (open, hits) => {
            const a = await open();
            await a.page.addScriptTag({path:script});
            await a.page.evaluate(() => ssIndianOptimization.set({menuFps:60}));
            assert.equal(await a.marker(), "pending");
            assert.equal(hits.length, 0);
            assert.equal(await a.fire(), 1);
            assert.equal(await a.marker(), "1");
            assert.equal(await (await open()).fire(), 0);
            assert.equal(hits.length, 1);
        });
        await test("Failed hit followed by Apply and reload still retries until success", async (open, hits, replies) => {
            replies.push(503, 0, 200);
            for (const expected of ["pending", "pending", "1", "1"]) {
                const a = await open();
                await a.fire();
                assert.equal(await a.marker(), expected);
                await a.page.evaluate(() => ssIndianOptimization.set({menuFps:45}));
                await a.page.close();
            }
            assert.equal(hits.length, 3);
        });
        for (const store of ["ssIndianOptimization", "ssShowchakra"]) {
            await test("Existing " + store + " settings skip the count", async (open, hits) => {
                const a = await open(store === "ssShowchakra" ?
                    () => localStorage.ssShowchakra = "{}" : () => localStorage.ssIndianOptimization = "{}");
                assert.equal(await a.fire(), 0);
                assert.equal(hits.length, 0);
                assert.equal(await a.marker(), null);
            });
        }
        await test("Two tabs share a single increment", async (open, hits) => {
            const a = await open(), b = await open();
            assert.deepEqual(await Promise.all([a.fire(), b.fire()]), [1, 1]);
            assert.equal(hits.length, 1);
            assert.equal(await b.marker(), "1");
        });
        await test("Stop cancels the timer and restart schedules it once", async (open, hits) => {
            const a = await open();
            await a.page.evaluate(() => ssIndianOptimization.stop());
            assert.equal(await a.fire(), 0);
            await a.page.evaluate(() => { ssIndianOptimization.start(); ssIndianOptimization.start(); });
            assert.equal(await a.fire(), 1);
            assert.equal(hits.length, 1);
        });
        await test("Renderer conflicts suppress counting before and after startup", async (open, hits) => {
            const a = await open(() => window.SSB_VERSION = "7.7.0");
            assert.equal(await a.fire(), 0);
            const b = await open();
            await b.page.evaluate(() => window.SSB_VERSION = "7.7.0");
            await b.fire();
            assert.equal(hits.length, 0);
        });
        await test("Inaccessible and read-only storage suppress counting", async (open, hits) => {
            for (const setup of [
                () => Object.defineProperty(window, "localStorage", {get() { throw Error("blocked"); }}),
                () => { Storage.prototype.setItem = () => { throw Error("quota"); }; }
            ]) {
                const a = await open(setup);
                assert.equal(await a.fire(), 0);
                assert.ok(await a.page.evaluate(() => ssIndianOptimization.status().running));
            }
            assert.equal(hits.length, 0);
        });
        await test("Single-tab fallback without Web Locks", async (open, hits) => {
            const a = await open(() => { Object.defineProperty(navigator,"locks",{value:undefined}); });
            await a.fire();
            assert.equal(await a.marker(), "1");
            assert.equal(hits.length, 1);
        });
        assert.deepEqual(errors, []);
        console.log("PASS", passed, "counter checks, zero page exceptions, no external requests");
    } finally { await browser.close(); }
}
run().catch(error => { console.error(error.stack); process.exitCode = 1; });
