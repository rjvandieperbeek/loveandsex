#!/bin/bash
# Zet de schermbeelden in het logboek, zodat ze zonder download te bekijken zijn. Terughalen: regels met @B@ achter elkaar, base64 -d, tar x.
cd /tmp/t; grep -iE "error|timed? ?out" appium.log | tail -15 | cut -c1-300 || true
tar cf - foto | base64 | fold -w 6000 | sed 's/^/@B@/'
