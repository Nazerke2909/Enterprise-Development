CREATE TABLE course_material (
    id uuid PRIMARY KEY,
    course_id uuid NOT NULL REFERENCES course (id) ON DELETE CASCADE,
    file_name text NOT NULL,
    file_path text NOT NULL,
    content_type text,
    size_bytes bigint,
    uploaded_by uuid REFERENCES app_user (id) ON DELETE SET NULL,
    uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX course_material_course_idx ON course_material (course_id);
