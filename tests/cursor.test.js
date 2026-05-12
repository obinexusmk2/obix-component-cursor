import { OBIXCursor } from '../src/Cursor.js';

describe('OBIXCursor', () => {
  test('initializes in CREATED state', () => {
    const cursor = new OBIXCursor();
    expect(cursor.state).toBe('CREATED');
  });

  test('supports 2D and 4D tracking modes', () => {
    const cursor2d = new OBIXCursor({ trackingMode: '2d' });
    const cursor4d = new OBIXCursor({ trackingMode: '4d', holoEnabled: true });
    expect(cursor2d.trackingMode).toBe('2d');
    expect(cursor4d.trackingMode).toBe('4d');
  });

  test('links to avatar for gaze tracking', () => {
    const cursor = new OBIXCursor({ holoEnabled: true });
    const mockAvatar = { id: 'avatar-1', position: {x:0,y:0,z:0,w:0} };
    cursor.linkToAvatar(mockAvatar);
    expect(cursor.avatarLinked).toBe(true);
  });

  test('destroys cleanly', () => {
    const cursor = new OBIXCursor();
    cursor.init();
    cursor.destroy();
    expect(cursor.state).toBe('DESTROYED');
  });
});