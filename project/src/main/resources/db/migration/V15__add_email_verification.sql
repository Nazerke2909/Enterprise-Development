ALTER TABLE app_user
ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE email_verification (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE,
    code_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_sent_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_email_verification_user
        FOREIGN KEY (user_id) REFERENCES app_user(id) ON DELETE CASCADE,
    CONSTRAINT chk_email_verification_attempts
        CHECK (attempts >= 0 AND attempts <= 5)
);

CREATE INDEX idx_email_verification_expires
ON email_verification(expires_at);
