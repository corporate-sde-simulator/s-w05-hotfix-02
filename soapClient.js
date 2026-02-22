/**
 * ====================================================================
 *  JIRA: SVC-1912 — Fix SOAP Client Timeout & Retry
 * ====================================================================
 *  P1 | Points: 2 | Labels: legacy, javascript
 *
 *  SOAP client for legacy inventory system has no timeout — hangs
 *  forever when legacy system is down. Also no retry on transient errors.
 *
 *  ACCEPTANCE CRITERIA:
 *  - [ ] 30-second timeout on SOAP calls
 *  - [ ] Retry 3x with exponential backoff for 5xx errors
 *  - [ ] Circuit breaker after 5 consecutive failures
 * ====================================================================
 */

class SoapClient {
    constructor(wsdlUrl) {
        this.wsdlUrl = wsdlUrl;
        this.failureCount = 0;
    }

    async call(method, params) {
        // BUG: No timeout — hangs indefinitely if legacy system is unresponsive
        const envelope = this.buildEnvelope(method, params);

        try {
            // Simulated HTTP call
            const response = await this.httpPost(this.wsdlUrl, envelope);
            this.failureCount = 0;
            return this.parseResponse(response);
        } catch (error) {
            this.failureCount++;
            // BUG: No retry — fails immediately on first error
            // Should retry 3 times with exponential backoff
            throw error;
        }
    }

    buildEnvelope(method, params) {
        // BUG: Params not XML-escaped — special chars (<, >, &) break SOAP envelope
        let paramsXml = '';
        for (const [key, value] of Object.entries(params)) {
            paramsXml += `<${key}>${value}</${key}>`;  // BUG: value not escaped
        }
        return `<?xml version="1.0"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body><${method}>${paramsXml}</${method}></soap:Body>
</soap:Envelope>`;
    }

    parseResponse(xml) {
        // Simplified — returns raw XML
        return xml;
    }

    async httpPost(url, body) {
        // Stub for actual HTTP POST
        return '<response>OK</response>';
    }
}

module.exports = { SoapClient };
