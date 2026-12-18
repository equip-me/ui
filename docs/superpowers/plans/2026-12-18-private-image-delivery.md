# Deploy a release to a host without registry credentials

Anonymous pulls of the new package are denied. Avoid changing package visibility or installing a long-lived registry credential. Use a manually dispatched job with read-only package access, no repository checkout and a fixed package name. Pull by digest, encrypt for the operator with an ephemeral public certificate, and verify the encrypted file SHA-256 and image ID against the workflow log. Load and test the exact build before switching the frontend.
