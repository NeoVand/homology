# starts the studio again (needed after a new short has got its folder)
cd $W; [ -f dev.pid ] && kill $(cat dev.pid) 2>/dev/null; sleep 1; cd film/v1; nohup node node_modules/vite/bin/vite.js dev --port 5300 --strictPort > ../../v.log 2>&1 & echo $! > $W/dev.pid; for i in $(seq 20); do curl -s -o /dev/null -m 5 http://localhost:5300/v5s && break; sleep 1; done
