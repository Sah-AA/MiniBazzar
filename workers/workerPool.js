const {Worker} = require('worker_threads');

class WorkerPool {
    constructor(workerFile, poolSize) {
        this.workerFile = workerFile;
        this.poolSize = poolSize;
        this.workers = [];
        this.freeWorkers = [];
        this.queue = [];

        for (let i = 0 ; i < poolSize; i++) {
            this._createWorker();
        }
    }
    _createWorker() {
            const worker = new Worker(this.workerFile);
            worker.on('message',(result)=>{
                const {resolve} = worker.currentTask;
                worker.currentTask = null; 

                this.freeWorkers.push(worker);
                resolve(result);

                this._processQueue();
            });

            worker.on('error',(err)=>{
                const {reject} = worker.currentTask;
                worker.currentTask = null;
                this.freeWorkers.push(worker);
                reject(err);
                this._processQueue();

            });

            this.freeWorkers.push(worker);
            this.workers.push(worker);

        }

        _processQueue() {
            if(this.queue.length > 0 && this.freeWorkers.length > 0){
                const {workerData , resolve , reject} = this.queue.shift();
                const worker = this.freeWorkers.shift();
                worker.currentTask = {resolve,reject};
                worker.postMessage(workerData)

            }
        }

        run(workerData){
            return new Promise((resolve,reject)=>{
                if(this.freeWorkers.length > 0 ){
                    const worker  = this.freeWorkers.shift();
                    worker.currentTask = {resolve,reject};
                    worker.postMessage(workerData);
                }else{
                    console.log("All worker busy , request queued....");
                    this.queue.push({workerData, resolve, reject})
                }
            })
        }

}


module.exports = WorkerPool;