const GoogleIntegration = (() => {
  const config = {
    scriptUrl:
      "https://script.google.com/macros/s/AKfycbwvjGECWh4iFdOTv_hOp3DBI_bIiB84viWJCvENcz54fGJSORFKq4Czob6qfeLyjcIadA/exec",
    spreadsheetId: "1mS1pWpbva6_wuZr1g2Xv0NBVE9-f4WmUglRk9TZu9Z4",
    folderName: "1pXCJ-HgwPDVfq6UB6M9UA-ujWIfcVmCh",
  };

  async function submitPayload(payload, files) {
    try {
      const bodyData = JSON.stringify({
        payload: payload || {},
        files: files || {}
      });

      const response = await fetch(config.scriptUrl, {
        method: "POST",
        body: bodyData,
      });

      const result = await response.json();

      return result;
    } catch (error) {
      console.error("Google Integration Error:", error);

      return {
        success: false,
        message: error.message,
      };
    }
  }

  return {
    config,
    submitPayload,
  };
})();
