CREATE TABLE submission (
    id uuid PRIMARY KEY,
    assignment_id uuid NOT NULL REFERENCES assignment (id) ON DELETE CASCADE,
    student_id uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    text_answer text,
    file_name text,
    file_path text,
    submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX submission_assignment_idx ON submission (assignment_id);
CREATE INDEX submission_student_idx ON submission (student_id);

CREATE TABLE submission_feedback (
    submission_id uuid PRIMARY KEY REFERENCES submission (id) ON DELETE CASCADE,
    grade integer,
    comment text,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT submission_grade_range CHECK (grade IS NULL OR (grade >= 0 AND grade <= 100))
);
