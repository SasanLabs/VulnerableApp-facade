import { LevelInformation, ResourceType } from "../interface/State";

/**
 * Utility function for fetching data by doing an Http Get call.
 * @param uri , resource URL
 * @param callback , callback function to invoke on Api response
 * @param isJson , to parse the response and return json object if True and text in case of False
 */
export function getResource(
  uri: string,
  callback: Function,
  isJson: boolean
): void {
  fetch(uri)
    .then((res) => {
      if (!res.ok) {
        throw new Error(
          "Request to " + uri + " failed with status " + res.status
        );
      }
      return isJson ? res.json() : res.text();
    })
    .then(
      (result) => {
        callback({ isSuccessful: true, data: result });
      },
      (error) => {
        callback({ isSuccessful: false, error: error });
      }
    );
}

export function removeChildByParentElementId(elementId: string): void {
  let documentElement = document.getElementById(elementId);
  while (documentElement && documentElement.lastElementChild) {
    documentElement.removeChild(documentElement.lastElementChild);
  }
}

export function appendStaticResourcesToDocument(
  selectedLevel: LevelInformation
): void {
  removeChildByParentElementId("scripts");
  removeChildByParentElementId("styles");
  selectedLevel.resourceInformation.staticResources.forEach((resourceURI) => {
    if (resourceURI.resourceType === ResourceType.JAVASCRIPT) {
      const script = document.createElement("script");
      script.src = resourceURI.uri + "?p=" + new Date().getTime();
      script.type = "module";
      document.getElementById("scripts")?.appendChild(script);
    } else if (resourceURI.resourceType === ResourceType.CSS) {
      let cssElement = document.createElement("link");
      cssElement.href = resourceURI.uri;
      cssElement.type = "text/css";
      cssElement.rel = "stylesheet";
      document.getElementById("styles")?.appendChild(cssElement);
    }
  });
}

export function manipulateDOM(elementId: string, content: string): void {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = content;
  }
}
