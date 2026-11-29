CREATE TABLE course (
    id uuid PRIMARY KEY,
    title text NOT NULL,
    description text,
    invite_code text NOT NULL UNIQUE,
    created_by uuid REFERENCES app_user (id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX course_invite_code_idx ON course (invite_code);
