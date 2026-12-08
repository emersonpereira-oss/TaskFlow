
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';

import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Collapsible } from '@/components/ui/collapsible';
import { WebBadge } from '@/components/web-badge';

import {
  BottomTabInset,
  MaxContentWidth,
  Spacing,
} from '@/constants/theme';

import { useTheme } from '@/hooks/use-theme';

export default function ExploreScreen() {
  const safeAreaInsets = useSafeAreaInsets();

  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };

  const theme = useTheme();

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
    default: {
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
    },
  });

  return (
    <ScrollView
      style={[
        styles.scrollView,
        { backgroundColor: theme.background },
      ]}
      contentInset={insets}
      contentContainerStyle={[
        styles.contentContainer,
        contentPlatformStyle,
      ]}
    >
      <ThemedView style={styles.container}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="subtitle">
            Explorar
          </ThemedText>

          <ThemedText
            style={styles.centerText}
            themeColor="textSecondary"
          >
            Conheça melhor os recursos do TaskFlow e
            descubra como organizar suas tarefas.
          </ThemedText>

          <ExternalLink href="https://docs.expo.dev" asChild>
            <Pressable
              style={({ pressed }) => pressed && styles.pressed}
            >
              <ThemedView
                type="backgroundElement"
                style={styles.linkButton}
              >
                <ThemedText type="link">
                  Documentação Expo
                </ThemedText>

                <SymbolView
                  tintColor={theme.text}
                  name={{
                    ios: 'arrow.up.right.square',
                    android: 'link',
                    web: 'link',
                  }}
                  size={12}
                />
              </ThemedView>
            </Pressable>
          </ExternalLink>
        </ThemedView>

        <ThemedView style={styles.sectionsWrapper}>
          <Collapsible title="Organização de tarefas">
            <ThemedText type="small">
              O TaskFlow ajuda você a organizar suas atividades,
              acompanhar prazos e manter suas tarefas em ordem.
            </ThemedText>

            <ThemedText type="small">
              Utilize a tela inicial para visualizar e gerenciar
              suas tarefas cadastradas.
            </ThemedText>
          </Collapsible>

          <Collapsible title="Prioridades">
            <ThemedText type="small">
              As prioridades ajudam a identificar quais atividades
              precisam de mais atenção.
            </ThemedText>

            <ThemedText type="small">
              Organize suas tarefas de acordo com a importância
              e a urgência de cada atividade.
            </ThemedText>
          </Collapsible>

          <Collapsible title="Android, iOS e Web">
            <ThemedView
              type="backgroundElement"
              style={styles.collapsibleContent}
            >
              <ThemedText type="small">
                O aplicativo pode ser utilizado em diferentes
                plataformas, como Android, iOS e navegador web.
              </ThemedText>

              <Image
                source={require('@/assets/images/tutorial-web.png')}
                style={styles.imageTutorial}
                contentFit="contain"
              />
            </ThemedView>
          </Collapsible>

          <Collapsible title="Personalização">
            <ThemedText type="small">
              O TaskFlow utiliza uma identidade visual escura,
              com tons de azul, para proporcionar uma experiência
              moderna e organizada.
            </ThemedText>
          </Collapsible>

          <Collapsible title="Tecnologias utilizadas">
            <ThemedText type="small">
              O projeto utiliza React Native e Expo para a
              construção da interface, além do Firebase para
              os recursos de autenticação e armazenamento.
            </ThemedText>
          </Collapsible>
        </ThemedView>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },

  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },

  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
  },

  titleContainer: {
    gap: Spacing.three,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },

  centerText: {
    textAlign: 'center',
    maxWidth: 420,
  },

  pressed: {
    opacity: 0.7,
  },

  linkButton: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
    justifyContent: 'center',
    gap: Spacing.one,
    alignItems: 'center',
  },

  sectionsWrapper: {
    gap: Spacing.five,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },

  collapsibleContent: {
    alignItems: 'center',
    padding: Spacing.three,
    gap: Spacing.two,
  },

  imageTutorial: {
    width: '100%',
    aspectRatio: 296 / 171,
    borderRadius: Spacing.three,
    marginTop: Spacing.two,
  },
});
