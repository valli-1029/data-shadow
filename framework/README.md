# DataShadow Framework

## Overview

DataShadow is a browser-first privacy framework that helps applications minimize personal data transmission by deciding where tasks should execute.

## Features

- Sensitive data detection
- Data classification
- Local and remote execution decisions
- Data minimization
- User consent management
- Offline request queuing
- Local data storage
- Audit logging
- Hybrid execution

## Installation

Import the framework using its public entry point:

```js
import {executeDataShadow,getAvailableTasks} from "./index.js";
```

## Available Tasks

- calculate_average
- validate_email
- calculate_student_report

## Execution Types

- LOCAL: Processing happens in the browser.
- REMOTE: Required minimized data is sent to the server.
- HYBRID: Sensitive fields remain local while permitted fields are sent remotely.

## Privacy

Unknown fields require review. Fields marked LOCAL_ONLY or NEVER_TRANSMIT are not sent to the remote server.

## Current Limitations

- Browser storage uses IndexedDB.
- The current full execution pipeline is browser-oriented.
- Node.js integration currently verifies public API imports, not full task execution.
- Consent is maintained in memory.

## Project Status

Prototype implementation with working local, remote, hybrid, consent, offline queueing, and audit functionality.