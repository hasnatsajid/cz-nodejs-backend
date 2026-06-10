# Stop the frontend
bash kill_process.sh 9000

# Start the frontend
bash start_app.sh

# Empty nginx cache
rm -rf /var/cache/nginx/*