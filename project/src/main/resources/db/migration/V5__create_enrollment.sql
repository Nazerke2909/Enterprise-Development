CREATE TABLE enrollment (
    id uuid PRIMARY KEY,
    course_id uuid NOT NULL REFERENCES course (id) ON DELETE CASCADE,
    student_id uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    enrolled_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT enrollment_unique UNIQUE (course_id, student_id)
);

CREATE INDEX enrollment_student_idx ON enrollment (student_id);
