#!/usr/bin/env python3
"""Install the pinned upstream AWASH runtime locally; never commit its files."""
import pathlib, subprocess, tempfile, shutil
ROOT=pathlib.Path(__file__).resolve().parents[1]
PIN="f42ab5db0ef2f109aec7ee1d50042b52f629cfee"
REPO="https://github.com/cunsesjh/yanyu_ios_guanxing.git"
FILES="""web/shared/awash-browser-worker.js
web/shared/awash-browser-checkpoint-worker.js
web/shared/sequence_rules.js
web/shared/data.js
web/shared/born_talent_data.js
web/shared/battle_talent_data.js
web/shared/life_hedao_data.js
web/shared/extra_attr_data.js
web/shared/equip_data.js
web/shared/kongfu_data.js
web/role/role.js
web/shared/wash_role_context.js
web/shared/wash_route_engine.js
web/shared/wash_source_engine.js
awash/sequence.js
awash/wash_search_core.js
awash/wash_fixed_chain.js
awash/infinite_seed_frontier.js
awash/initial_route_engine/data.js
awash/initial_route_engine/wasm_data.js
awash/initial_route_engine/core_glue.js""".splitlines()
def main():
    with tempfile.TemporaryDirectory() as tmp:
        src=pathlib.Path(tmp)
        subprocess.run(["git","init","-q",tmp],check=True)
        subprocess.run(["git","-C",tmp,"fetch","--depth=1",REPO,PIN],check=True)
        subprocess.run(["git","-C",tmp,"checkout","--detach","FETCH_HEAD"],check=True)
        assert subprocess.check_output(["git","-C",tmp,"rev-parse","HEAD"],text=True).strip()==PIN
        dest=ROOT/"vendor"/"awash"
        # The upstream published layout places awash/ beside shared/ under web/.
        for filename in FILES:
            target=dest/(filename if filename.startswith("web/") else "web/"+filename)
            target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(src/filename,target)
        print("Installed",len(FILES),"AWASH runtime files from",PIN)
if __name__=="__main__":
    main()
