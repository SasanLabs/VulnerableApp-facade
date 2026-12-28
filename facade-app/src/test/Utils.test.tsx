import {
  removeChildByParentElementId,
  appendStaticResourcesToDocument,
  manipulateDOM,
} from "../Utilities/Utils";
import { ResourceType } from "../interface/State";

describe("removeChildByParentElementId()", () => {
  it("should remove all the child elements after calling the removeChildByParentElementId function", () => {
    document.body.innerHTML = `<div id="parent">
      <p>child 1</p>
      <p>child 2</p>
      <p>child 3</p>
    </div>`;
    const parentElement = document.getElementById("parent");
    expect(parentElement?.children?.length).toBe(3);
    removeChildByParentElementId("parent");
    expect(parentElement?.children?.length).toBe(0);
  });
});

describe("appendStaticResourcesToDocument()", () => {
  const selectedLevel = {
    levelIdentifier: "LEVEL_1",
    variant: "SECURE",
    hints: [
      {
        vulnerabilityTypes: [{ identifierType: "CWE", value: "WASC-1" }],
        description: "vulnerability hint 1",
      },
    ],
    resourceInformation: {
      htmlResource: {
        resourceType: ResourceType.HTML,
        isAbsolute: false,
        uri: "/",
      },
      staticResources: [
        {
          resourceType: ResourceType.JAVASCRIPT,
          isAbsolute: false,
          uri: "/dummy_javascript_uri",
        },
        {
          resourceType: ResourceType.CSS,
          isAbsolute: false,
          uri: "/dummy_css_uri",
        },
      ],
    },
  };
  it("should modify the content of an element.", () => {
    document.body.innerHTML = `<div id="scripts"></div><div id="styles"></div>`;
    appendStaticResourcesToDocument(selectedLevel);
    const parentScriptsElement = document.getElementById("scripts");
    const parentStylesElement = document.getElementById("styles");
    expect(parentScriptsElement?.children.length).toBe(1);
    expect(parentStylesElement?.children.length).toBe(1);
  });
});

describe("getResource()", () => {
  // setupTests.ts replaces getResource with a jest.fn() for the component
  // tests, so pull in the real implementation here.
  const { getResource } = jest.requireActual("../Utilities/Utils");
  const originalFetch = (global as any).fetch;

  afterEach(() => {
    (global as any).fetch = originalFetch;
  });

  const callGetResource = (isJson: boolean) =>
    new Promise((resolve) => getResource("/some/uri", resolve, isJson));

  it("should report success with the body when the response is ok", async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: () => Promise.resolve("<p>level content</p>"),
    });
    const result: any = await callGetResource(false);
    expect(result.isSuccessful).toBe(true);
    expect(result.data).toBe("<p>level content</p>");
  });

  it("should report failure when the response status is not ok", async () => {
    (global as any).fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 502,
      text: () => Promise.resolve("<html>502 Bad Gateway</html>"),
      json: () => Promise.reject(new Error("not json")),
    });
    const result: any = await callGetResource(false);
    expect(result.isSuccessful).toBe(false);
    expect(result.data).toBeUndefined();
  });

  it("should report failure when the request itself fails", async () => {
    (global as any).fetch = jest
      .fn()
      .mockRejectedValue(new Error("network down"));
    const result: any = await callGetResource(true);
    expect(result.isSuccessful).toBe(false);
  });
});

describe("manipulateDOM()", () => {
  it("should modify the content of an element.", () => {
    document.body.innerHTML = `<div id="parent">
      <p>child 1</p>
    </div>`;
    const parentElement = document.getElementById("parent");
    const content = "<p>modified content</p>";
    manipulateDOM("parent", content);
    expect(parentElement?.innerHTML).toBe(content);
  });
});
