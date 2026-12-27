"""Runs dashboard/build/spec-drift.py: the path agentic-workflow-driver starts it by.

The driver looks for this file in a project; the kit keeps the script in dashboard/build/.
This one runs that one in the same process, with the same arguments, output and exit code.
"""
import os
import runpy
import sys

TARGET = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dashboard/build", "spec-drift.py")

sys.argv[0] = TARGET
sys.path[0] = os.path.dirname(TARGET)  # what Python puts there when the script is started itself
runpy.run_path(TARGET, run_name="__main__")
