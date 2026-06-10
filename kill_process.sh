#!/bin/bash

# Check if the port number is provided
if [ -z "$1" ]; then
  echo "Usage: $0 <port>"
  exit 1
fi

PORT=$1

# Find the PID of the process using the specified port
PID=$(sudo lsof -t -i:$PORT)

# Check if a process is found
if [ -z "$PID" ]; then
  echo "No process found running on port $PORT"
  exit 1
fi

# Kill the process
sudo kill -9 $PID

# Verify if the process has been terminated
if [ $? -eq 0 ]; then
  echo "Process running on port $PORT has been terminated."
else
  echo "Failed to terminate the process running on port $PORT."
fi
