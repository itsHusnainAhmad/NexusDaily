import { sanitizeHtml, stripHtml } from '../../lib/utils/sanitize';

describe('Sanitize Utility', () => {
  test('sanitizeHtml should remove script tags', () => {
    const input = '<p>Hello</p><script>alert("xss")</script>';
    expect(sanitizeHtml(input)).toBe('<p>Hello</p>');
  });

  test('stripHtml should remove all tags', () => {
    const input = '<div><b>Bold</b> Text</div>';
    expect(stripHtml(input)).toBe('Bold Text');
  });
});
