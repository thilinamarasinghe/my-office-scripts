// ==UserScript==
// @name         Office Master Loader
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Remotely loads scripts from GitHub based on PC_ID
// @match        https://*.ageesdatacenter.com/gtn*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/thilinamarasinghe/my-office-scripts/main/master_loader.user.js
// @downloadURL  https://raw.githubusercontent.com/thilinamarasinghe/my-office-scripts/main/master_loader.user.js
// ==/UserScript==

(function () {
    'use strict';

    // ⚠️ ඔයාගේ GitHub Username සහ Repo නම මෙතනට දාන්න (අගට / එක තියෙන්න ඕන)
    const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/thilinamarasinghe/my-office-scripts/main/';

    // PC_ID එක හදාගන්න / වෙනස් කරන්න Tampermonkey menu එකේ option එකක්
    GM_registerMenuCommand('Set PC ID (boss / staff_01)', () => {
        const current = GM_getValue('pc_id', 'default');
        const next = prompt('Please Config this PC ID:', current);
        if (next !== null && next.trim() !== '') {
            GM_setValue('pc_id', next.trim());
            alert('PC ID saved as: ' + next.trim() + '. Please refresh Page ');
        }
    });

    const pcId = GM_getValue('pc_id', 'default');
    const cacheBust = '?t=' + Date.now(); // හැමවෙලේම අලුත්ම version එක ගන්න

    // 1. config.json එක GitHub එකෙන් කියවනවා
    GM_xmlhttpRequest({
        method: 'GET',
        url: GITHUB_RAW_BASE + 'config.json' + cacheBust,
        onload: function (res) {
            if (res.status !== 200) {
                console.error('[MasterLoader] config.json load failed:', res.status);
                return;
            }
            try {
                const config = JSON.parse(res.responseText);
                const scripts = (config.pc_rules && Object.prototype.hasOwnProperty.call(config.pc_rules, pcId))
    ? config.pc_rules[pcId]
    : [];
                console.log(`[MasterLoader] PC: ${pcId} | Scripts to load:`, scripts);

                // 2. ඒ PC එකට අදාළ හැම script එකක්ම load කරලා run කරනවා
                scripts.forEach(file => loadRemoteScript(file));
            } catch (e) {
                console.error('[MasterLoader] config.json parse error:', e);
            }
        }
    });

    function loadRemoteScript(filename) {
        GM_xmlhttpRequest({
            method: 'GET',
            url: GITHUB_RAW_BASE + filename + cacheBust,
            onload: function (res) {
                if (res.status === 200) {
                    try {
                        new Function(res.responseText)();
                        console.log(`[MasterLoader] Loaded: ${filename}`);
                    } catch (e) {
                        console.error(`[MasterLoader] Error running ${filename}:`, e);
                    }
                } else {
                    console.error(`[MasterLoader] Failed to load ${filename}: HTTP ${res.status}`);
                }
            }
        });
    }
})();
