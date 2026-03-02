# Research Findings: Package Upgrades

## Dependency Analysis

**Decision**: Upgrade all packages to their latest major/minor/patch versions using `npm-check-updates -u`.
**Rationale**: The request strongly implies bringing the system up to date. Using `npm-check-updates` comprehensively rewrites `package.json` to the highest available matching versions. Identified major updates include `eslint` (v9 -> v10) and `antd` (v5 -> v6). 
**Alternatives considered**: Only updating minor and patch versions (`yarn upgrade`). This was rejected as it often leaves systems lagging behind major secure releases, and the user specifically requested a package version upgrade which implies modernizing the stack.

## Peer Dependency Resolution

**Decision**: Use `yarn install` natively to resolve and install the new dependencies, addressing any peer conflicts manually if they arise (e.g., matching React 19 peer deps in third-party libraries).
**Rationale**: React 19 is a relatively new release. Some libraries may not explicitly list React 19 as a peer dependency yet.
**Alternatives considered**: Using `--legacy-peer-deps` with npm. Rejected because we are using Yarn (berry/classic), and it is better to have sound dependency trees in a strict environment constraint workflow.
