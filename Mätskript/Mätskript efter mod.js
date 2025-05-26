// ==UserScript==
// @name         Mättest efter modifiering.
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  Mäter laddtider 2000 och sparar alla i localStorage först efter sista mätningen
// @match        http://localhost/myexamweb/basline/*
// @match        http://localhost/myexamweb/alpine/*
// @grant        none
// ==/UserScript==
console.log("Startar laddningstest...");

(function () {
  'use strict';

  const MAX_RUNS = 2000;
  const STORAGE_COUNTER_KEY = 'autoTest_runCounter';
  const STORAGE_DATA_KEY = 'autoTest_resultData';

  if (document.readyState === 'complete') {
    startMeasurement();
  } else {
    window.addEventListener('load', startMeasurement);
  }

  function startMeasurement() {
    const measurementTime = Math.round(performance.now());
    let runNumber = parseInt(localStorage.getItem(STORAGE_COUNTER_KEY)) || 0;
    let logData = localStorage.getItem(STORAGE_DATA_KEY) || "Mätning,Laddtid (ms)\n";

    runNumber++;
    logData += `${runNumber},${measurementTime}\n`;

    localStorage.setItem(STORAGE_COUNTER_KEY, runNumber);
    localStorage.setItem(STORAGE_DATA_KEY, logData);

    console.log(`Mätning ${runNumber} av ${MAX_RUNS} - ${measurementTime}ms`);

    if (performance.clearResourceTimings) {
      performance.clearResourceTimings();
    }

    if (runNumber >= MAX_RUNS) {
      try {
        exportCSV(logData);
      } catch (err) {
        console.error("Fel vid export av CSV:", err);
      }
      localStorage.removeItem(STORAGE_COUNTER_KEY);
      localStorage.removeItem(STORAGE_DATA_KEY);
    } else {
      setTimeout(() => {
        window.location.reload();
      }, 4000);
    }
  }

  function exportCSV(csvContent) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `AutoLaddtider_${timestamp}.csv`;

    try {
      const csvBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const csvUrl = URL.createObjectURL(csvBlob);
      const downloadLink = document.createElement("a");
      downloadLink.href = csvUrl;
      downloadLink.download = filename;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(csvUrl);

      console.log(`CSV-filen ${filename} har hämtats.`);
    } catch (error) {
      console.error("Ett fel uppstod vid skapandet av CSV-filen:", error);
    }
  }

})();