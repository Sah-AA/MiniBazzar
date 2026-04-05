const cluster = require('cluster');
const os = require('os');
const app = require('./server');

const PORT = process.env.PORT || 3000;
const totalCPUs = os.cpus().length;

if(cluster.isMaster){
    console.log('Nodemon detected change and restarted!');
    console.log(`Master process ${process.pid} is running`);
    

    for(let i=0; i<totalCPUs; i++){
        cluster.fork();
    }
    const workerRestarts = {};

    cluster.on('exit',(worker , code , signal)=>{
        const pid = worker.process.pid;

        workerRestarts[pid] = (workerRestarts[pid] || 0) + 1;
        if(workerRestarts[pid] > 5){
            console.log(`Worker ${pid} has been restarted more than 5 times. Not restarting again.`);
            return;
        }
        console.log(`Worker ${worker.process.pid} died! Starting new worker...`);
        cluster.fork();
    })
}else{
    app.listen(PORT, ()=>{
        console.log(`Worker ${process.pid} is running on http://localhost:${PORT}`);
    });
}