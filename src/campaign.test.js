const campaign = "utm_source=facebook&utm_medium=paid_social&utm_campaign=spring_2027&utm_content=expertise";
function visit(search) {
  window.history.replaceState(null, "", "/?" + search);
  jest.isolateModules(() => require("../public/campaign"));
  return window.websiteCampaign.current();
}

afterEach(() => {
  jest.restoreAllMocks();
  sessionStorage.clear();
  delete window.websiteCampaign;
});

test("use only fixed campaign codes, expiring after 30 minutes", () => {
  const now = Date.now();
  jest.spyOn(Date, "now").mockReturnValue(now);
  expect(visit(campaign + "&utm_term=ignored&message=ignored")).toEqual({
    utm_source: "facebook", utm_medium: "paid_social", utm_campaign: "spring_2027", utm_content: "expertise",
  });
  expect(sessionStorage.getItem(sessionStorage.key(0))).not.toContain("ignored");
  Date.now.mockReturnValue(now + 30 * 60 * 1000);
  expect(visit("subject=math")).toBeNull();
  expect(sessionStorage.length).toBe(0);
});

test.each(["utm_source=instagram", campaign + "&utm_content=founder",
  campaign.replace("expertise", "arbitrary-text"), campaign.replace("facebook", "unknown")])(
  "reject incomplete, ambiguous or unknown labels and clear previous attribution (%s)", search => {
    expect(visit(campaign)).toBeTruthy();
    expect(visit(search)).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

test("recheck stored values before use", () => {
  visit(campaign);
  const key = sessionStorage.key(0);
  sessionStorage.setItem(key, sessionStorage.getItem(key).replace("expertise", "untrusted"));
  expect(window.websiteCampaign.current()).toBeNull();
  sessionStorage.setItem(key, "{");
  expect(visit("")).toBeNull();
});

test("storage can be disabled", () => {
  jest.spyOn(window, "sessionStorage", "get").mockImplementation(() => { throw Error("blocked"); });
  expect(visit(campaign)).toBeNull();
});
