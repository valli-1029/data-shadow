
const DB_NAME = "DataShadowDB";
const STORE_NAME = "localContext";

function openDatabase() {

    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 5);
    

        request.onupgradeneeded = function () {

            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: "id" });
            }
            if (!db.objectStoreNames.contains("offlineQueue")) {
                db.createObjectStore("offlineQueue", { keyPath: "id" });
            }
            if (!db.objectStoreNames.contains("completedRequests")) {
                db.createObjectStore("completedRequests", { keyPath: "id" });
            }
            if(!db.objectStoreNames.contains("auditLogs")) {
    db.createObjectStore("auditLogs",{keyPath:"id"});
}
        };

        request.onsuccess = function () {
            resolve(request.result);
        };

        request.onerror = function () {
            reject(request.error);
        };
    });
}

async function saveLocalData(id, data) {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).put({
            id: id,
            data: data
        });

        transaction.oncomplete = function () {
            db.close();
            resolve(true);
        };

        transaction.onerror = function () {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getLocalData(id) {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(STORE_NAME, "readonly");

        const request = transaction.objectStore(STORE_NAME).get(id);

        request.onsuccess = function () {
            db.close();
            resolve(request.result?.data || null);
        };

        request.onerror = function () {
            db.close();
            reject(request.error);
        };
    });
}

async function saveOfflineRequest(requestData) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction("offlineQueue", "readwrite");

        transaction.objectStore("offlineQueue").put(requestData);

        transaction.oncomplete = function () {
            db.close();
            resolve(true);
        };

        transaction.onerror = function () {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getOfflineRequests() {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction("offlineQueue", "readonly");

        const request = transaction.objectStore("offlineQueue").getAll();

        request.onsuccess = function () {
            resolve(request.result);
        };

        request.onerror = function () {
            reject(request.error);
        };

        transaction.oncomplete = function () {
            db.close();
        };
    });
}

async function deleteOfflineRequest(id) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction("offlineQueue", "readwrite");

        transaction.objectStore("offlineQueue").delete(id);

        transaction.oncomplete = function () {
            db.close();
            resolve(true);
        };

        transaction.onerror = function () {
            db.close();
            reject(transaction.error);
        };
    });
}

async function saveCompletedRequest(id,result) {
    const db=await openDatabase();

    return new Promise((resolve,reject)=>{
        const transaction=db.transaction("completedRequests","readwrite");

        transaction.objectStore("completedRequests").put({
            id:id,
            result:result,
            status:"COMPLETED"
        });

        transaction.oncomplete=function() {
            db.close();
            resolve(true);
        };

        transaction.onerror=function() {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getCompletedRequest(id) {
    const db=await openDatabase();

    return new Promise((resolve,reject)=>{
        const transaction=db.transaction("completedRequests","readonly");

        const request=transaction.objectStore("completedRequests").get(id);

        request.onsuccess=function() {
            resolve(request.result || null);
        };

        request.onerror=function() {
            reject(request.error);
        };

        transaction.oncomplete=function() {
            db.close();
        };
    });
}
async function getAllCompletedRequests() {
    const db=await openDatabase();

    return new Promise((resolve,reject)=>{
        const transaction=db.transaction("completedRequests","readonly");
        const request=transaction.objectStore("completedRequests").getAll();

        request.onsuccess=function() {
            resolve(request.result);
        };

        request.onerror=function() {
            reject(request.error);
        };

        transaction.oncomplete=function() {
            db.close();
        };
    });
}

async function saveAuditLog(log) {
    const db=await openDatabase();

    return new Promise((resolve,reject)=>{
        const transaction=db.transaction("auditLogs","readwrite");
        transaction.objectStore("auditLogs").add(log);

        transaction.oncomplete=function() {
            resolve(true);
        };

        transaction.onerror=function() {
            reject(transaction.error);
        };
    });
}

async function getAuditLogsFromDB() {
    const db=await openDatabase();

    return new Promise((resolve,reject)=>{
        const transaction=db.transaction("auditLogs","readonly");
        const request=transaction.objectStore("auditLogs").getAll();

        request.onsuccess=function() {
            resolve(request.result);
        };

        request.onerror=function() {
            reject(request.error);
        };
    });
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
    getAuditLogsFromDB
};
