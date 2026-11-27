// Detect DevTools + disable
(() => {
  let devtoolsOpen = false;
  const threshold = 160;
  
  setInterval(() => {
    if (window.outerHeight - window.innerHeight > threshold ||
        window.outerWidth - window.innerWidth > threshold) {
      devtoolsOpen = true;
      handleDevToolsDetected();
    }
  }, 500);
  
  // Check console.log
  const originalLog = console.log;
  console.log = () => handleDevToolsDetected();
  
  // Check debugger
  setInterval(() => {
    const start = performance.now();
    debugger;
    const end = performance.now();
    if (end - start > 100) handleDevToolsDetected();
  }, 1000);
  
  function handleDevToolsDetected() {
    devtoolsOpen = true;
    document.body.innerHTML = '<h1>DevTools detected!</h1>';
    while(true) debugger;
  }
  
  // Trap console methods
  ['log', 'warn', 'error', 'info', 'debug'].forEach(method => {
    console[method] = () => handleDevToolsDetected();
  });
})();
