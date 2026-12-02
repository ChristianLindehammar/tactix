import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { GenericCourt } from '@/components/GenericCourt';
import { sportsConfig } from '@/constants/sports';
import { DragProvider } from '@/context/DragContext';
import { useSport } from '@/context/SportContext';
import { useTeam } from '@/context/TeamContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useTranslation } from '@/hooks/useTranslation';
import { PlayerType } from '@/types/models';
import { DropAction } from '@/utils/resolveDrop';

/**
 * A button for the corner of the team court that opens the court full screen, where the players
 * can still be dragged. The bench stays on the team tab, so players only move around the court.
 */
export const FullScreenCourt = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t('showCourtFullScreen')}
        hitSlop={8}
        style={styles.expandBadge}
      >
        <MaterialIcons name="fullscreen" size={22} color="#fff" />
      </Pressable>
      {open && <FullScreen onClose={() => setOpen(false)} />}
    </>
  );
};

const FullScreen = ({ onClose }: { onClose: () => void }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const background = useThemeColor({}, 'background') as string;
  const textColor = useThemeColor({}, 'text') as string;
  const { team, updatePlayerPosition } = useTeam();
  const { selectedSport } = useSport();
  const [area, setArea] = useState({ width: 0, height: 0 });

  // Without a bench here, a drop can only move a player around the court
  const handleDrop = (player: PlayerType, action: DropAction) => {
    if (action.type === 'reposition') updatePlayerPosition(player.id, action.position);
  };

  if (!team || !selectedSport) return null;

  const { Svg, aspectRatio } = sportsConfig[selectedSport];
  const court =
    area.width / area.height > aspectRatio
      ? { width: area.height * aspectRatio, height: area.height }
      : { width: area.width, height: area.width / aspectRatio };

  return (
    <Modal visible animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      {/* A modal is outside the app's root view, so gestures need their own */}
      <GestureHandlerRootView
        testID="court-full-screen"
        style={[styles.fullScreen, { backgroundColor: background, paddingTop: insets.top, paddingBottom: insets.bottom + 8 }]}
      >
        <View style={styles.header}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12} style={styles.closeButton}>
            <MaterialIcons name="close" size={28} color={textColor} />
          </Pressable>
        </View>
        <DragProvider onDrop={handleDrop}>
          <View
            testID="court-full-screen-area"
            style={styles.area}
            onLayout={e => setArea({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
          >
            {area.width > 0 && area.height > 0 && (
              <View style={court}>
                <GenericCourt
                  availableWidth={court.width}
                  availableHeight={court.height}
                  playerPositions={team.startingPlayers}
                  CourtSvg={Svg}
                  aspectRatio={aspectRatio}
                />
              </View>
            )}
          </View>
        </DragProvider>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  expandBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    padding: 4,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  fullScreen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  closeButton: {
    padding: 4,
  },
  area: {
    flex: 1,
    marginHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
