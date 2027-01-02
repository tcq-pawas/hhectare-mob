import React from 'react';
import Renderer, { act } from 'react-test-renderer';
import { Image } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { ProfilePhotoPicker } from '../src/screens/auth/ProfilePhotoPicker';
import { ProfileAvatar } from '../src/components/ui/ProfileAvatar';
import { register } from '../src/services/api/auth';
import { client } from '../src/services/api/client';

jest.mock('../src/services/api/client', () => ({
  client: { post: jest.fn() },
}));

it('selects, previews, cancels replacement and removes an optional photo', async () => {
  const onChange = jest.fn();
  let app!: Renderer.ReactTestRenderer;
  const photo = {
    uri: 'file:///cache/me.jpg',
    name: 'me.jpg',
    type: 'image/jpeg',
  };
  await act(() => {
    app = Renderer.create(
      <ProfilePhotoPicker onChange={onChange} disabled={false} />,
    );
  });
  const press = async (label: string) => {
    await act(async () => {
      await app.root.findByProps({ accessibilityLabel: label }).props.onPress();
    });
  };
  try {
    expect(
      app.root.findByProps({ accessibilityLabel: 'Default profile icon' }),
    ).toBeDefined();
    (launchImageLibrary as jest.Mock).mockResolvedValueOnce({
      assets: [{ uri: photo.uri, fileName: photo.name, type: photo.type }],
    });
    await press('Add photo');
    expect(onChange).toHaveBeenCalledWith(photo);
    await act(() => {
      app.update(
        <ProfilePhotoPicker
          onChange={onChange}
          photo={photo}
          disabled={false}
        />,
      );
    });
    expect(app.root.findByType(Image).props.source.uri).toBe(photo.uri);
    (launchImageLibrary as jest.Mock).mockResolvedValueOnce({
      didCancel: true,
    });
    await press('Change photo');
    expect(onChange).toHaveBeenCalledTimes(1);
    await press('Remove photo');
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  } finally {
    await act(() => app.unmount());
  }
});
it('falls back to the person icon if a profile image cannot load', async () => {
  let app!: Renderer.ReactTestRenderer;
  await act(() => {
    app = Renderer.create(
      <ProfileAvatar uri="data:image/jpeg;base64,invalid" />,
    );
  });
  try {
    await act(() => app.root.findByType(Image).props.onError());
    expect(app.root.findAllByType(Image)).toHaveLength(0);
    expect(
      app.root.findByProps({ accessibilityLabel: 'Default profile icon' }),
    ).toBeDefined();
  } finally {
    await act(() => app.unmount());
  }
});
it('keeps JSON registration without a photo and uses multipart for an image', async () => {
  const runtime = globalThis as typeof globalThis & {
    FormData: typeof FormData;
  };
  const original = runtime.FormData;
  const fields = {
    name: 'Demo',
    identifier: 'demo@example.com',
    password: 'DemoPass123',
    password2: 'DemoPass123',
    role: 'Buyer' as const,
    terms_accepted: true,
  };
  const photo = {
    uri: 'file:///cache/me.jpg',
    name: 'me.jpg',
    type: 'image/jpeg',
  };
  const post = client.post as jest.Mock;
  post.mockResolvedValue({ data: {} });
  try {
    runtime.FormData = jest.requireActual(
      'react-native/Libraries/Network/FormData',
    ).default;
    await register(fields);
    expect(post).toHaveBeenCalledWith('/auth/register/', fields);
    await register({ ...fields, profile_photo: photo });
    const form = post.mock.calls[1][1];
    expect(form.getAll('profile_photo')).toEqual([photo]);
    expect(form.getAll('terms_accepted')).toEqual(['true']);
    expect(form.getAll('identifier')).toEqual([fields.identifier]);
  } finally {
    runtime.FormData = original;
  }
});
