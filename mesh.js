const { exec } = require('child_process');
const fs = require('fs');

let baselineSize = 0;
let sirenActive = false;
const photoPath = '/tmp/lutika_eye.jpg';

console.log("LUTIKA INTRAWEB: MONITORING START...");

setInterval(function() {
    
    const cmd = "ffmpeg -y -i /dev/video0 -frames:v 1 " + photoPath + " -loglevel quiet";
    
    exec(cmd, function(err) {
        if (err || !fs.existsSync(photoPath)) return;

        const stats = fs.statSync(photoPath);
        const currentSize = stats.size;

        if (baselineSize === 0) {
            baselineSize = currentSize;
            console.log("Baseline Set: " + baselineSize + " bytes");
        }

        let difference = Math.abs(currentSize - baselineSize);

        
        if (difference > (baselineSize * 0.04)) {
            if (!sirenActive) {
                console.log("!!! MOVEMENT DETECTED !!!");
                exec("aplay /home/nipun/siren.wav &");
                sirenActive = true;
            }
        } else {
            if (sirenActive) {
                console.log("SYSTEM SECURE.");
                exec("pkill aplay");
                sirenActive = false;
            }
        }

        
        try {
            if (fs.existsSync(photoPath)) {
                fs.unlinkSync(photoPath);
            }
        } catch (e) {}

        baselineSize = currentSize;
    });
}, 1000);
