import * as React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FullScreenCourt } from '../team/FullScreenCourt';
import { sportsConfig } from '@/constants/sports';
import { TeamContext } from '@/context/TeamContext';

jest.mock('@/context/SportContext', () => ({ useSport: () => ({ selectedSport: 'basketball' }) }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

const team = {
  id: 'a',
  name: 'F12 Basket',
  sport: 'basketball',
  startingPlayers: [
    { id: 'maja', name: 'Maja', position: 'Center', courtPosition: { x: 0.5, y: 0.5 } },
    { id: 'ella', name: 'Ella', position: 'PointGuard', courtPosition: { x: 0.2, y: 0.8 } },
  ],
  benchPlayers: [{ id: 'leo', name: 'Leo', position: 'PointGuard' }],
  configurations: [{ id: 'zon', name: 'Zon', playerPositions: {} }],
  selectedConfigurationId: 'zon',
};

const setup = () => {
  const value = { team, teams: [team], updatePlayerPosition: jest.fn(), movePlayerToBench: jest.fn() };
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <TeamContext.Provider value={value as any}>
        <FullScreenCourt />
      </TeamContext.Provider>
    </SafeAreaProvider>,
  );
  return value;
};

const openFullScreen = () => {
  fireEvent.press(screen.getByLabelText('Show court full screen'));
  const fullScreen = screen.getByTestId('court-full-screen');
  // The court fills the space it is given, so give it some
  act(() => {
    fireEvent(screen.getByTestId('court-full-screen-area'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 780 } },
    });
  });
  return within(fullScreen);
};

test('the court opens full screen with the players on it, and closes again', () => {
  setup();
  expect(screen.queryByTestId('court-full-screen')).toBeNull();

  const fullScreen = openFullScreen();
  expect(fullScreen.getByText('Maja')).toBeTruthy();
  expect(fullScreen.getByText('Ella')).toBeTruthy();
  // The bench stays on the team tab
  expect(fullScreen.queryByText('Leo')).toBeNull();

  fireEvent.press(fullScreen.getByLabelText('Close'));
  expect(screen.queryByTestId('court-full-screen')).toBeNull();
});

test('a player dragged on the full screen court stays where it was dropped', () => {
  const { updatePlayerPosition, movePlayerToBench } = setup();
  openFullScreen();

  fireGestureHandler(getByGestureTestId('drag-maja'), [
    { state: State.BEGAN, absoluteX: 195, absoluteY: 390, translationX: 0, translationY: 0 },
    { state: State.ACTIVE, absoluteX: 195, absoluteY: 390, translationX: 0, translationY: 0 },
    { state: State.ACTIVE, absoluteX: 255, absoluteY: 300, translationX: 60, translationY: -90 },
    { state: State.END, absoluteX: 255, absoluteY: 300, translationX: 60, translationY: -90 },
  ]);

  const [id, position] = updatePlayerPosition.mock.lastCall;
  expect(id).toBe('maja');
  // The area is narrower than the court, so the court spans its width
  const width = 390;
  const height = width / sportsConfig.basketball.aspectRatio;
  expect(position.x).toBeCloseTo(0.5 + 60 / width);
  expect(position.y).toBeCloseTo(0.5 - 90 / height);
  expect(movePlayerToBench).not.toHaveBeenCalled();
});
