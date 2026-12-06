#!/bin/bash
# usage: run.sh <variant A|B|C> <level> <id> <from> <to> <mute|""> <outsuffix>
V=$1; LV=$2; ID=$3; FB=$4; TB=$5; MU=$6; SUF=$7
case $V in
 A) PRE="";;
 B) PRE="const {PATCHES:P}=await import('/src/touch/sound/patches.ts'); const t={...P.trioBassoon, level:$LV}; delete t.continuo; for(const k of Object.keys(P.seaCello)) delete P.seaCello[k]; Object.assign(P.seaCello,t);";;
 C) PRE="const {PATCHES:P}=await import('/src/touch/sound/patches.ts'); const t={...P.seaCello, sample:'capViolone', level:$LV}; delete t.bow; delete t.phoneLift; for(const k of Object.keys(P.seaCello)) delete P.seaCello[k]; Object.assign(P.seaCello,t);";;
esac
cd /home/user/The-Well-Tempered-Game/tools/touch/listening-session
echo "[[\"fluteHarp\",\"$ID\",1]]" > /tmp/claude-0/s/233240367994/scratchpad/fh/l-$ID.json
env LIST=/tmp/claude-0/s/233240367994/scratchpad/fh/l-$ID.json PORT=5300 FROM_BAR=$FB TO_BAR=$TB SUF=$SUF MUTE="$MU" PRE="$PRE" SCORE=1 node render.cjs /tmp/claude-0/s/233240367994/scratchpad/fh/out 2>&1 | cut -c1-200
