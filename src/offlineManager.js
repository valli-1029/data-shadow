import {getLocalData,saveCompletedRequest,deleteOfflineRequest,getOfflineRequests,saveOfflineRequest,getCompletedRequest} from "./localStorage.js";
import {reconstructResult} from "./reconstructor.js";
function isOnline() {
    return navigator.onLine;
}
function createOfflineRequest(task,data,localRecordId) {
    return {
        id:crypto.randomUUID(),
        task:task,
        data:data,
        localRecordId:localRecordId,
        createdAt:new Date().toISOString(),
        status:"PENDING"
    };
}

async function queueRemoteRequest(task,data,localRecordId=null) {
    const allowedTasks=["calculate_average"];

    if(!allowedTasks.includes(task)) {
        throw new Error("Unsupported offline task");
    }

    const request=createOfflineRequest(task,data,localRecordId);

    await saveOfflineRequest(request);

    return request;
}

async function processOfflineQueue() {

    if(!isOnline()) {
        return;
    }

    const requests=await getOfflineRequests();

    const endpoints={
        calculate_average:"http://localhost:3000/calculate-average"
    };

    for(const request of requests) {

        try {

            const response=await fetch(endpoints[request.task],{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify(request.data)
            });

            if(!response.ok) {
                continue;
            }
const remoteResult=await response.json();

let finalResult=remoteResult;

if(request.localRecordId) {
    const localData=await getLocalData(request.localRecordId);

    finalResult=reconstructResult(
        localData,
        remoteResult,
        Object.keys(localData || {})
    );
}

await saveCompletedRequest(
    request.id,
    finalResult
);

await deleteOfflineRequest(request.id);

console.log("Offline request completed:",request.id,finalResult);

console.log("Offline request completed:",request.id,result);

        }
        catch(error) {
            console.log("Request still pending:",request.id);
        }
    }
}

function startOfflineSync() {
    window.addEventListener("online",processOfflineQueue);
}
async function retrieveOfflineResult(requestId) {
    const result=await getCompletedRequest(requestId);

    if(!result) {
        return {
            status:"PENDING",
            result:null
        };
    }

    return {
        status:result.status,
        result:result.result
    };
}

export {
    isOnline,
    createOfflineRequest,
    queueRemoteRequest,
    processOfflineQueue,
    startOfflineSync,
    retrieveOfflineResult
};