
# DataShadow Framework

## 1. Overview

DataShadow is a browser-first privacy framework designed to minimize unnecessary personal data transmission between client applications and remote servers.

It analyzes application data, applies privacy policies, and decides whether a task should execute locally, remotely, or through hybrid execution.

## 2. Key Features

- Sensitive data detection
- Structured and unstructured data classification
- Configurable privacy policies
- Automatic execution decisions
- Local execution
- Remote execution
- Hybrid execution
- Data minimization
- User consent management
- Offline request queuing
- IndexedDB local storage
- Audit logging
- Custom task registration

## 3. Project Structure

```text
data-shadow/
│
├── framework/
│   ├── index.js
│   ├── analyzer.js
│   ├── classifier.js
│   ├── detector.js
│   ├── text_detector.js
│   ├── decisionEngine.js
│   ├── co-ordinator.js
│   ├── localExecutor.js
│   ├── minimizer.js
│   ├── privacyPolicy.js
│   ├── taskRegistry.js
│   ├── reconstructor.js
│   ├── offlineManager.js
│   ├── localStorage.js
│   ├── consentManager.js
│   ├── auditLogger.js
│   ├── package.json
│   └── README.md
│
├── demo/
│   └── integration.js
│
├── server/
├── src/
├── tests/
└── index.html
```

## 4. Installation and Import

Import functions through the public entry point:

```js
import {
    executeDataShadow,
    analyzeData,
    getAvailableTasks,
    registerTask,
    registerPrivacyPolicy
} from "./index.js";
```

For an application outside this folder, configure the appropriate package or relative import path.

## 5. Available Tasks

- calculate_average
- validate_email
- calculate_student_report

Use `getAvailableTasks()` to retrieve registered tasks.

## 6. Custom Task Registration

Applications can register their own tasks:

```js
registerTask("calculate_total",{
    requiredFields:["price","quantity"],
    allowedExecution:["LOCAL"],
    offlineAllowed:false
});
```

Supported execution types:

- LOCAL
- REMOTE
- HYBRID

## 7. Configurable Privacy Policies

Applications can define privacy rules:

```js
registerPrivacyPolicy("city","LOCAL_ONLY");
registerPrivacyPolicy("salary","NEVER_TRANSMIT");
registerPrivacyPolicy("marks","REMOTE_ALLOWED");
```

Supported policies:

- LOCAL_ONLY: Keep the field on the client.
- NEVER_TRANSMIT: Never send the field remotely.
- REMOTE_ALLOWED: Permit transmission when required by an approved task.
- REQUIRES_REVIEW: Default policy for unknown fields.

## 8. Execution Types

- LOCAL: Processing happens in the browser.
- REMOTE: Required permitted data is sent to the server.
- HYBRID: Local and remote processing are combined.

## 9. Privacy and Security

- Unknown fields require review.
- Sensitive fields are retained locally according to their policies.
- Remote payloads are minimized.
- User consent is required for remote execution.
- Audit logs record execution decisions and events.

## 10. Offline Support

The framework uses IndexedDB to store local context, completed requests, audit logs, and queued remote requests.

Queued requests can be processed when connectivity returns.

## 11. Current Limitations

- Full task execution is browser-oriented.
- IndexedDB is required for browser storage.
- Node.js integration currently verifies public API imports, not full execution.
- Consent is maintained in memory.
- The framework is a prototype and has not undergone independent security auditing.

## 12. Project Status

DataShadow is a working prototype demonstrating local, remote, and hybrid execution, configurable privacy policies, consent handling, offline queueing, and audit logging.
