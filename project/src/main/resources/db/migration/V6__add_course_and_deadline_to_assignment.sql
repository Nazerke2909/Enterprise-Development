ALTER TABLE assignment
    ADD COLUMN course_id uuid REFERENCES course (id) ON DELETE CASCADE,
    ADD COLUMN deadline timestamptz;

CREATE INDEX assignment_course_idx ON assignment (course_id);
