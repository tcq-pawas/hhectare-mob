import React from 'react';
import { TextInput, Text } from 'react-native';
import Renderer, { act } from 'react-test-renderer';
import { EnquiryChat } from '../src/screens/common/enquiries/EnquiryChat';
import { listReplies, postReply } from '../src/services/api/marketplace';

const enquiry = {
  id: 'e1',
  buyer: 'Buyer',
  propertyId: 'p1',
  status: 'Pending' as const,
  opening: 'Original message',
  preview: 'Reply',
  date: 'Today',
};
const reply = {
  id: 1,
  text: 'Reply',
  mine: false,
  created_at: '2026-12-01T12:00:00Z',
};

it.each([true, false])(
  'loads and sends messages (sellerSide=%s)',
  async sellerSide => {
    (listReplies as jest.Mock).mockResolvedValue([reply]);
    (postReply as jest.Mock).mockResolvedValue({
      ...reply,
      id: 2,
      text: 'Hello',
      mine: true,
    });
    let view!: Renderer.ReactTestRenderer;
    await act(async () => {
      view = Renderer.create(
        <EnquiryChat
          enquiry={enquiry}
          sellerSide={sellerSide}
          otherName="Other"
        />,
      );
    });
    const text = () =>
      view.root.findAllByType(Text).map(node => node.props.children);
    const send = () =>
      view.root.findByProps({ accessibilityLabel: 'Send message' }).props;
    const input = () => view.root.findByType(TextInput).props;
    expect(text()).toEqual(
      expect.arrayContaining(['Original message', 'Reply', 'Other']),
    );
    expect(send().disabled).toBe(true);
    await act(async () => input().onChangeText(' Hello '));
    expect(send().disabled).toBe(false);
    await act(async () => send().onPress());
    expect(postReply).toHaveBeenCalledWith('e1', 'Hello', expect.any(String));
    expect(input().value).toBe('');
    expect(text()).toContain('Hello');
    await act(async () => view.unmount());
  },
);
