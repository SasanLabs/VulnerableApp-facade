function getCurrentVulnerabilityDetails() {
  return Object.assign({}, window.globalUtilityState);
}

function getCurrentVulnerabilityLevel() {
  let details = window.getCurrentVulnerabilityDetails();
  return details.activeVulnerabilityLevelIdentifier;
}

function getCurrentVulnerability() {
  let details = window.getCurrentVulnerabilityDetails();
  return details.activeVulnerabilityIdentifier;
}

function doPostAjaxCall(callBack, url, isJson, data, headers = {}) {
  let xmlHttpRequest = new XMLHttpRequest();
  xmlHttpRequest.onreadystatechange = function () {
    return genericResponseHandler(xmlHttpRequest, callBack, isJson);
  };
  xmlHttpRequest.open("POST", url, true);

  for (const header in headers) {
    xmlHttpRequest.setRequestHeader(header, headers[header]);
  }

  xmlHttpRequest.send(data);
}

function doGetAjaxCall(callBack, url, isJson, headers = {}) {
  let xmlHttpRequest = new XMLHttpRequest();
  xmlHttpRequest.onreadystatechange = function () {
    genericResponseHandler(xmlHttpRequest, callBack, isJson);
  };
  xmlHttpRequest.open("GET", url, true);
  xmlHttpRequest.setRequestHeader(
    "Content-Type",
    isJson ? "application/json" : "text/html"
  );

  for (const header in headers) {
    xmlHttpRequest.setRequestHeader(header, headers[header]);
  }

  xmlHttpRequest.send();
}

function genericResponseHandler(xmlHttpRequest, callBack, isJson) {
  if (xmlHttpRequest.readyState == XMLHttpRequest.DONE) {
    // XMLHttpRequest.DONE == 4
    if (
      xmlHttpRequest.status == 200 ||
      xmlHttpRequest.status == 401 ||
      xmlHttpRequest.status == 403
    ) {
      if (isJson) {
        callBack(JSON.parse(xmlHttpRequest.responseText), xmlHttpRequest);
      } else {
        callBack(xmlHttpRequest.responseText, xmlHttpRequest);
      }
    } else if (xmlHttpRequest.status == 400) {
      alert("There was an error 400");
    } else {
      alert("something else other than 200/401 was returned");
    }
  }
}

/**
 * DONOT USE THIS METHOD.
 *
 * @deprecated Returning a ws(s):// URL for a WebSocket level and an http path for
 * everything else from one method, based on hidden state, is what let LEVEL_3's own HTTP
 * session-setup call silently turn into a WebSocket URL once this method became
 * protocol-aware. Existing callers keep working, but call getHttpUrlForVulnerabilityLevel()
 * or getWebSocketUrlForVulnerabilityLevel() instead, so the transport is explicit at the
 * call site rather than depending on the active level's protocol.
 * @returns
 */
function getUrlForVulnerabilityLevel() {
  let details = window.getCurrentVulnerabilityDetails();
  return details.protocol === "WS"
    ? getWebSocketUrlForVulnerabilityLevel()
    : getHttpUrlForVulnerabilityLevel();
}

function getUrlForVulnerability() {
  let details = window.getCurrentVulnerabilityDetails();
  return "/VulnerableApp/" + details.activeVulnerabilityIdentifier;
}

/**
 * DONOT USE THIS METHOD.
 *
 * Only for VulnerableApp, for easy shortcut (Backward compatibility). Always the HTTP(S)
 * path, even for a WebSocket level: a level that also exposes a companion REST endpoint
 * (such as a session setup call made before opening its WebSocket) needs this one.
 * @returns
 */
function getHttpUrlForVulnerabilityLevel() {
  let details = window.getCurrentVulnerabilityDetails();
  return (
    "/VulnerableApp/" +
    details.activeVulnerabilityIdentifier +
    "/" +
    details.activeVulnerabilityLevelIdentifier
  );
}

/**
 * DONOT USE THIS METHOD.
 *
 * Only for VulnerableApp, for easy shortcut (Backward compatibility). Always the ws(s)://
 * handshake URL for the active level, whatever its protocol: use this to open the
 * WebSocket itself, never to build a companion HTTP endpoint such as a session setup call.
 * @returns
 */
function getWebSocketUrlForVulnerabilityLevel() {
  let details = window.getCurrentVulnerabilityDetails();
  let scheme = window.location.protocol === "https:" ? "wss://" : "ws://";
  return (
    scheme +
    window.location.host +
    "/VulnerableApp/ws/" +
    details.activeVulnerabilityIdentifier +
    "/" +
    details.activeVulnerabilityLevelIdentifier
  );
}

// Only the WebSocket of the level being shown stays open, so it is closed when the user
// moves to another level or vulnerability. The handlers are removed first so the template
// that is being replaced never gets a late callback.
let activeWebSocket = null;

function closeActiveWebSocket() {
  if (activeWebSocket) {
    activeWebSocket.onopen = null;
    activeWebSocket.onmessage = null;
    activeWebSocket.onclose = null;
    activeWebSocket.onerror = null;
    activeWebSocket.close();
    activeWebSocket = null;
  }
}

function openWebSocketForVulnerabilityLevel() {
  closeActiveWebSocket();
  activeWebSocket = new WebSocket(getWebSocketUrlForVulnerabilityLevel());
  return activeWebSocket;
}
