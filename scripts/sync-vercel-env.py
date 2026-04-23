#!/usr/bin/env python3
"""
Create/update Supabase env vars on a Vercel project via API.

Prerequisites (export before running):
  VERCEL_TOKEN          — https://vercel.com/account/tokens (create token)
  VERCEL_PROJECT_ID     — Vercel → Project → Settings → General → Project ID
  NEXT_PUBLIC_SUPABASE_URL
  NEXT_PUBLIC_SUPABASE_ANON_KEY

Optional:
  VERCEL_TEAM_ID        — if the project is under a team (Settings → General)

Usage:
  cd CHEMECR-WEBSITE
  export VERCEL_TOKEN=...
  export VERCEL_PROJECT_ID=prj_...
  export NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
  export NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
  python3 scripts/sync-vercel-env.py

Then redeploy on Vercel (Deployments → Redeploy).

API: https://vercel.com/docs/rest-api/reference/endpoints/projects/create-one-or-more-environment-variables
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request


def main() -> int:
    token = os.environ.get("VERCEL_TOKEN", "").strip()
    project = os.environ.get("VERCEL_PROJECT_ID", "").strip()
    supabase_url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").strip()
    anon = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "").strip()
    team = os.environ.get("VERCEL_TEAM_ID", "").strip()

    missing = [
        n
        for n, v in [
            ("VERCEL_TOKEN", token),
            ("VERCEL_PROJECT_ID", project),
            ("NEXT_PUBLIC_SUPABASE_URL", supabase_url),
            ("NEXT_PUBLIC_SUPABASE_ANON_KEY", anon),
        ]
        if not v
    ]
    if missing:
        print("Missing:", ", ".join(missing), file=sys.stderr)
        return 1

    target = ["production", "preview", "development"]
    pairs = [
        ("NEXT_PUBLIC_SUPABASE_URL", supabase_url),
        ("NEXT_PUBLIC_SUPABASE_ANON_KEY", anon),
    ]

    q = ["upsert=true"]
    if team:
        q.append(f"teamId={urllib.parse.quote(team)}")
    query = "&".join(q)

    encoded_project = urllib.parse.quote(project, safe="")
    base = (
        f"https://api.vercel.com/v10/projects/{encoded_project}/env?{query}"
    )

    for key, value in pairs:
        body = json.dumps(
            {
                "key": key,
                "value": value,
                "type": "encrypted",
                "target": target,
                "comment": "Supabase (scripts/sync-vercel-env.py)",
            }
        ).encode()
        req = urllib.request.Request(
            base,
            data=body,
            method="POST",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req) as resp:
                raw = resp.read().decode()
        except urllib.error.HTTPError as e:
            err = e.read().decode() or str(e)
            print(f"HTTP {e.code} for {key}: {err}", file=sys.stderr)
            return 1
        snippet = (raw[:120] + "…") if len(raw) > 120 else raw
        print(f"OK {key}: {snippet}")

    print("Done. Trigger a redeploy on Vercel for the new values to apply.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
