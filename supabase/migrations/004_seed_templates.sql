-- 004_seed_templates.sql
-- Default system templates (idempotent)

INSERT INTO public.templates (id, user_id, name, description, template_type, configuration, is_default)
VALUES
    (
        '00000000-0000-0000-0000-000000000101',
        NULL,
        'Executive Business Report',
        'Clean corporate report with executive summary, key findings, and recommendations.',
        'docx',
        '{"pageSize": "A4", "font": "Calibri", "fontSize": 11, "sections": ["Executive Summary", "Key Findings", "Recommendations", "Next Steps"]}'::jsonb,
        TRUE
    ),
    (
        '00000000-0000-0000-0000-000000000102',
        NULL,
        'Academic Research Paper',
        'Structured academic layout with abstract, methodology, results, and discussion.',
        'docx',
        '{"pageSize": "A4", "font": "Times New Roman", "fontSize": 12, "sections": ["Abstract", "Introduction", "Methodology", "Results", "Conclusion"]}'::jsonb,
        TRUE
    ),
    (
        '00000000-0000-0000-0000-000000000201',
        NULL,
        'Formal Project Brief (PDF)',
        'Printable A4 project brief with header, footer, and page numbering.',
        'pdf',
        '{"size": "A4", "orientation": "Portrait", "margin": "Normal", "pageNumbers": true}'::jsonb,
        TRUE
    ),
    (
        '00000000-0000-0000-0000-000000000301',
        NULL,
        'Startup Pitch Deck',
        '8-slide investor deck covering problem, solution, market, traction, and ask.',
        'pptx',
        '{"theme": "Slate Indigo", "slideCount": 8, "audience": "Investors"}'::jsonb,
        TRUE
    )
ON CONFLICT (id) DO NOTHING;
