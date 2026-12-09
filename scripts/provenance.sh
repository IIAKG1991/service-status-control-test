#!/usr/bin/env bash
set -euo pipefail
[[ $PR =~ ^[1-9][0-9]*$ && $RUN =~ ^[1-9][0-9]*$ && $HEAD =~ ^[0-9a-f]{40}$ && $TREE =~ ^[0-9a-f]{40}$ && $DIGEST =~ ^[0-9a-f]{64}$ ]]
repo="repos/$GITHUB_REPOSITORY"
[[ $(git rev-parse HEAD) == "$GITHUB_SHA" && $(git rev-parse HEAD^{tree}) == "$TREE" ]]
[[ $(gh api "$repo/git/ref/heads/main" --jq .object.sha) == "$GITHUB_SHA" ]]
[[ $(gh api "$repo/git/commits/$HEAD" --jq .tree.sha) == "$TREE" ]]
gh api "$repo/pulls/$PR" | jq -e --arg r "$GITHUB_REPOSITORY" --arg h "$HEAD" --arg m "$GITHUB_SHA" '.merged and .base.repo.full_name==$r and .base.ref=="main" and .head.repo.full_name==$r and .head.sha==$h and .merge_commit_sha==$m' >/dev/null
gh api "$repo/actions/runs/$RUN" | jq -e --arg r "$GITHUB_REPOSITORY" --arg h "$HEAD" '.repository.full_name==$r and .head_repository.full_name==$r and .head_sha==$h and .path==".github/workflows/check.yml" and .event=="pull_request" and .status=="completed" and .conclusion=="success"' >/dev/null
