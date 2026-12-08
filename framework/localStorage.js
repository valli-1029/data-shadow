
const DB_NAME="DataShadowDB";
const DB_VERSION=5;
const STORE_NAME="localContext";

const STORE_NAMES=[
    "localContext",
    "offlineQueue",
    "completedRequests",
    "auditLogs"
];

function openDatabase() {
    return new Promise((resolve,reject)=>{
        if(typeof indexedDB==="undefined") {
            reject(new Error("IndexedDB is not available"));
            return;
        }

        const request=indexedDB.open(DB_NAME,DB_VERSION);
        let settled=false;

        request.onupgradeneeded=()=>{
            const db=request.result;

            for(const storeName of STORE_NAMES) {
                if(!db.objectStoreNames.contains(storeName)) {
                    db.createObjectStore(storeName,{keyPath:"id"});
                }
            }
        };

        request.onsuccess=()=>{
            const db=request.result;

            if(settled) {
                db.close();
                return;
            }

            db.onversionchange=()=>{
                db.close();
            };

            settled=true;
            resolve(db);
        };

        request.onerror=()=>{
            if(settled) return;
            settled=true;
            reject(request.error || new Error("Database opening failed"));
        };

        request.onblocked=()=>{
            if(settled) return;
            settled=true;
            reject(new Error("Database upgrade is blocked. Close other tabs using this database."));
        };
    });
}

async function runTransaction(storeName,mode,operation) {
    if(!STORE_NAMES.includes(storeName)) {
        throw new Error("Invalid database store");
    }

    const db=await openDatabase();

    return new Promise((resolve,reject)=>{
        let transaction;
        let request;
        let settled=false;

        function finish(error,result) {
            if(settled) return;
            settled=true;
            db.close();

            if(error) reject(error);
            else resolve(result);
        }

        try {
            transaction=db.transaction(storeName,mode);

            transaction.oncomplete=()=>{
                finish(null,request ? request.result : true);
            };

            transaction.onabort=()=>{
                finish(transaction.error || new Error("Database transaction aborted"));
            };

            transaction.onerror=()=>{
                // The transaction will normally abort after an error.
            };

            request=operation(transaction.objectStore(storeName));
            if(request) {
    request.onerror=()=>{
        finish(
            request.error || new Error("Database request failed")
        );
    };
}
        }
        catch(error) {
            if(transaction) {
                try {
                    transaction.abort();
                }
                catch {}
            }

            finish(error);
        }
    });
}

async function saveLocalData(id,data) {
    if(typeof id!=="string" || !id.trim()) {
        throw new Error("Local record ID is required");
    }

    if(!data || typeof data!=="object" || Array.isArray(data)) {
        throw new Error("Local data must be an object");
    }

    return runTransaction(STORE_NAME,"readwrite",store=>
        store.put({id,data})
    );
}

async function getLocalData(id) {
    const result=await runTransaction(STORE_NAME,"readonly",store=>
        store.get(id)
    );

    return result?.data ?? null;
}

async function saveOfflineRequest(requestData) {
    if(
        !requestData ||
        typeof requestData!=="object" ||
        typeof requestData.id!=="string" ||
        !requestData.id.trim()
    ) {
        throw new Error("Valid offline request ID is required");
    }

    return runTransaction("offlineQueue","readwrite",store=>
        store.add(requestData)
    );
}
async function updateOfflineRequest(id,updates) {
    if(typeof id!=="string" || !id.trim()) {
        throw new Error("Offline request ID is required");
    }

    if(!updates || typeof updates!=="object" || Array.isArray(updates)) {
        throw new Error("Invalid request updates");
    }

    return runTransaction("offlineQueue","readwrite",store=>{
        const request=store.get(id);

        request.onsuccess=()=>{
            if(!request.result) return;

            store.put({
                ...request.result,
                ...updates,
                id
            });
        };

        return request;
    });
}

async function getOfflineRequests() {
    return runTransaction("offlineQueue","readonly",store=>
        store.getAll()
    );
}

async function deleteOfflineRequest(id) {
    return runTransaction("offlineQueue","readwrite",store=>
        store.delete(id)
    );
}

async function saveCompletedRequest(id,result) {
    if(typeof id!=="string" || !id.trim()) {
        throw new Error("Completed request ID is required");
    }

    return runTransaction("completedRequests","readwrite",store=>
        store.add({
            id,
            result,
            status:"COMPLETED"
        })
    );
}

async function getCompletedRequest(id) {
    return runTransaction("completedRequests","readonly",store=>
        store.get(id)
    );
}

async function getAllCompletedRequests() {
    return runTransaction("completedRequests","readonly",store=>
        store.getAll()
    );
}

async function saveAuditLog(log) {
    if(!log || typeof log!=="object" ||
       typeof log.id!=="string" || !log.id.trim()) {
        throw new Error("Valid audit log ID is required");
    }

    return runTransaction("auditLogs","readwrite",store=>
        store.add(log)
    );
}

async function getAuditLogsFromDB() {
    return runTransaction("auditLogs","readonly",store=>
        store.getAll()
    );
}

export {
    saveLocalData,
    getLocalData,
    saveOfflineRequest,
    getOfflineRequests,
    deleteOfflineRequest,
    saveCompletedRequest,
    getCompletedRequest,
    getAllCompletedRequests,
    saveAuditLog,
    getAuditLogsFromDB,
    updateOfflineRequest
};
