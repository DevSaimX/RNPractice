import React from 'react';
import { Alert, Text, TextInput, TouchableOpacity } from 'react-native';
import { act, create } from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => children,
}));
jest.mock('@react-navigation/elements', () => ({ useHeaderHeight: () => 0 }));
jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }) => children,
}));
jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children({ navigation: { navigate: jest.fn() } }),
  }),
}));

test('adding twice, changing quantity, submitting and removing', async () => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn(async url => ({
    ok: true,
    json: async () =>
      url.endsWith('/categories')
        ? [{ categoryId: 1, categoryName: 'Fast Food' }]
        : [
            {
              foodItemId: 1,
              name: 'Burger',
              categoryName: 'Fast Food',
              price: 2.5,
            },
          ],
  }));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let app;
  try {
    await act(async () => {
      app = create(<App />);
    });
    const labels = () =>
      app.root
        .findAllByType(Text)
        .map(t => t.props.children.toString().replace(/,/g, ''));
    const press = label =>
      act(() => {
        const button = app.root
          .findAllByType(TouchableOpacity)
          .find(
            b =>
              b.findByType(Text).props.children.toString().replace(/,/g, '') ===
              label,
          );
        button.props.onPress();
      });
    press('Add to cart');
    press('Add to cart');
    expect(labels().filter(label => label === 'Remove')).toHaveLength(1);
    expect(labels()).toContain('Rs. 5.00');
    press('+');
    expect(labels()).toContain('Rs. 7.50');
    press('−');
    expect(labels()).toContain('Rs. 5.00');
    press('Place order');
    expect(alert).toHaveBeenCalledWith('Please enter your name');
    act(() => app.root.findByType(TextInput).props.onChangeText('Ali'));
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Invalid item' }),
    });
    await act(async () => {
      press('Place order');
    });
    expect(alert).toHaveBeenCalledWith('Order failed', 'Invalid item');
    expect(labels()).toContain('Rs. 5.00');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Order #1 placed' }),
    });
    await act(async () => {
      press('Place order');
    });
    expect(global.fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/orders$/),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: 'Ali',
          items: [{ foodItemId: 1, quantity: 2 }],
        }),
      },
    );
    expect(alert).toHaveBeenCalledWith('Order placed', 'Order #1 placed');
    expect(labels()).toContain('Rs. 0.00');
    press('Add to cart');
    press('Remove');
    expect(labels()).toContain('Rs. 0.00');
  } finally {
    act(() => app.unmount());
    global.fetch = originalFetch;
    alert.mockRestore();
  }
});
jest.setTimeout(30000);

test('a stalled menu shows retry and recovers when the server responds', async () => {
  jest.useFakeTimers();
  const originalFetch = global.fetch;
  global.fetch = jest.fn(
    (url, { signal }) =>
      new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')));
      }),
  );
  let app;
  try {
    await act(async () => {
      app = create(<App />);
    });
    await act(async () => {
      jest.advanceTimersByTime(10000);
    });
    const retry = app.root
      .findAllByType(TouchableOpacity)
      .find(button =>
        button
          .findByType(Text)
          .props.children.toString()
          .includes('Tap to retry'),
      );
    expect(retry.findByType(Text).props.children.toString()).toContain(
      'timed out',
    );
    global.fetch.mockImplementation(async url => ({
      ok: true,
      json: async () =>
        url.endsWith('/categories')
          ? []
          : [
              {
                foodItemId: 1,
                name: 'Burger',
                price: 450,
                categoryName: 'Fast Food',
              },
            ],
    }));
    await act(async () => {
      retry.props.onPress();
    });
    expect(
      app.root.findAllByType(Text).some(t => t.props.children === 'Burger'),
    ).toBe(true);
  } finally {
    act(() => app.unmount());
    global.fetch = originalFetch;
    jest.useRealTimers();
  }
});
