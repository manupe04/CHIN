<!--
  App: the router. It owns which screen is showing, the Rival chosen and the progress of the tutorial; each
  screen is one component in ./screens and gets what it needs as props. Game state lives in the session
  (src/game/session.svelte.ts), never here.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { RIVALS, type RivalProfile } from '../bot/bot';
  import { app, session } from '../game/session.svelte';
  import { BASICS, type LessonId } from '../game/tutorial';
  import { vuelta } from '../game/vuelta.svelte';
  import { i18n } from '../lib/i18n.svelte';
  import { setVolume } from '../lib/sound';
  import type { RegionId } from '../torneo/regions';
  import LogroNotice from './LogroNotice.svelte';
  import Rotate from './Rotate.svelte';
  import Sprites from './Sprites.svelte';
  import Custom from './screens/Custom.svelte';
  import Home from './screens/Home.svelte';
  import Logros from './screens/Logros.svelte';
  import Options from './screens/Options.svelte';
  import Play from './screens/Play.svelte';
  import Powers from './screens/Powers.svelte';
  import Profile from './screens/Profile.svelte';
  import Prep from './screens/Prep.svelte';
  import Result from './screens/Result.svelte';
  import Rivals from './screens/Rivals.svelte';
  import Rules from './screens/Rules.svelte';
  import Settings from './screens/Settings.svelte';
  import Tutorial from './screens/Tutorial.svelte';
  import Duel from './screens/Duel.svelte';
  import Story from './screens/Story.svelte';
  import Torneo from './screens/Torneo.svelte';
  import Vuelta from './screens/Vuelta.svelte';
  import { bodegonColours } from './scene/bodegones';
  import type { Screen } from './screens/screen';

  // The first time, the tutorial is offered before the home screen.
  let screen = $state<Screen>(app.settings.tutorialSeen ? 'home' : 'tutorial');
  let rival = $state.raw<RivalProfile>(RIVALS[0]);

  const go = (s: Screen) => {
    screen = s;
  };

  function prepare(r: RivalProfile = rival) {
    rival = r;
    touring = false;
    session.prepare(r, $state.snapshot(app.settings.options));
    go('prep');
  }

  /** The Rival whose profile was opened, and from where. */
  let viewed = $state.raw<RivalProfile>();
  let viewedFrom = $state<'rivals' | 'torneo'>('rivals');
  function see(r: RivalProfile, from: 'rivals' | 'torneo') {
    viewed = r;
    viewedFrom = from;
    go('profile');
  }

  /** La Vuelta: the Región chosen, and whether the Partida in course is one of its Torneo. */
  let region = $state<RegionId>(vuelta.current);
  let touring = $state(false);
  /** The Región the person is in, whose Bodegón colours the screen: its own screens and the Partidas of its Torneo. */
  const inside = $derived(
    screen === 'story' || screen === 'torneo' || screen === 'duel' ||
      (screen === 'profile' && viewedFrom === 'torneo') ||
      (touring && (screen === 'table' || screen === 'result'))
      ? region
      : null,
  );
  /** The first Partida, right after the tutorial: its result leads to La Vuelta. */
  let first = $state(false);
  let round = $state(0);
  let telling = $state<'open' | 'close'>('open');

  /** Into the chosen Región: what the Mozo has to tell comes first, once; then its Tabla. */
  function enter(id: RegionId = region) {
    region = id;
    for (const part of ['open', 'close'] as const) {
      const due = part === 'open' ? vuelta.isOpen(region) : vuelta.isWon(region);
      if (due && !vuelta.heard(region, part)) {
        telling = part;
        return go('story');
      }
    }
    go('torneo');
  }
  function told() {
    vuelta.hear(region, telling);
    // After winning a Región comes the map, where the next one opens.
    if (telling === 'close') go('vuelta');
    else enter();
  }
  function duel() {
    const next = vuelta.next(region);
    if (!next) return;
    rival = next.rival;
    round = next.round;
    touring = true;
    session.prepare(next.rival, vuelta.play(region).options, region);
    go('duel');
  }

  function start() {
    go('table');
    session.begin();
  }
  function quit() {
    session.leaveTutorial();
    go(touring ? 'torneo' : 'home');
  }

  /** The tutorial: a run of lessons, one at a time on the table. */
  let chapter = $state.raw<LessonId[]>(BASICS);
  let lessonAt = $state(0);
  let tutEnd = $state(false);
  let powersDone = $state(false);
  function seen() {
    if (app.settings.tutorialSeen) return;
    app.settings.tutorialSeen = true;
    app.save();
  }
  /** Where leaving the tutorial's offer goes back to: Home the first time, Options when opened from there. */
  let tutFrom: Screen = 'home';
  function openTutorial() {
    tutFrom = 'options';
    tutEnd = false;
    go('tutorial');
  }
  function learn(ids: LessonId[]) {
    seen();
    touring = false;
    chapter = ids;
    lessonAt = 0;
    session.teach(ids[0]);
    go('table');
  }
  function nextLesson() {
    if (lessonAt + 1 < chapter.length) return session.teach(chapter[++lessonAt]);
    if (chapter[0] === 'power') powersDone = true;
    session.leaveTutorial();
    tutEnd = true;
    go('tutorial');
  }
  function skipTutorial() {
    seen();
    go(tutFrom);
  }
  $effect(() => {
    if (session.result && screen === 'table') {
      const id = setTimeout(() => go('result'), 900);
      return () => clearTimeout(id);
    }
  });
  /** The game is landscape only: an upright screen is covered, and a Partida in course waits paused under it. */
  const upright = new MediaQuery('(orientation: portrait)');
  $effect(() => {
    if (upright.current && session.running) session.pause(true);
  });
  /** The sliders are heard while they move, not only when they are let go. */
  $effect(() => setVolume(app.settings.volume, app.settings.ambience));
  $effect(() => {
    document.documentElement.lang = i18n.lang;
  });
</script>

<Sprites />
{#if upright.current}<Rotate />{/if}

<div inert={upright.current} style={bodegonColours(inside)}>
  {#if screen === 'home'}
    <Home {go} />
  {:else if screen === 'vuelta'}
    <Vuelta onpick={enter} onback={() => go('home')} />
  {:else if screen === 'torneo'}
    <Torneo {region} onplay={duel} onsee={(r) => see(r, 'torneo')} onback={() => go('vuelta')} />
  {:else if screen === 'duel'}
    <Duel {rival} {region} {round} onstart={start} onback={() => go('torneo')} />
  {:else if screen === 'story'}
    <Story {region} part={telling} ondone={told} />
  {:else if screen === 'rivals'}
    <Rivals
      last={viewed?.id}
      onsee={(r) => see(r, 'rivals')}
      onback={() => {
        viewed = undefined;
        go('home');
      }}
    />
  {:else if screen === 'profile' && viewed}
    {@const who = viewed}
    <Profile
      rival={who}
      onchallenge={viewedFrom === 'rivals' && vuelta.canChallenge(who.id)
        ? () => {
            first = false;
            prepare(who);
          }
        : undefined}
      locked={viewedFrom === 'rivals' && !vuelta.canChallenge(who.id)}
      onback={() => go(viewedFrom)}
    />
  {:else if screen === 'prep'}
    <Prep {rival} onback={() => go(viewed === rival && viewedFrom === 'rivals' ? 'profile' : 'rivals')} onstart={start} />
  {:else if screen === 'table'}
    <Play lesson={lessonAt} lessons={chapter.length} onnext={nextLesson} onquit={quit} />
  {:else if screen === 'tutorial'}
    <Tutorial
      ended={tutEnd}
      {powersDone}
      onlearn={learn}
      onplay={() => {
        first = !vuelta.heard('buenos-aires', 'open');
        prepare(RIVALS[0]);
      }}
      onhome={() => go('home')}
      onskip={skipTutorial}
    />
  {:else if screen === 'result'}
    <Result
      {rival}
      onhome={() => go('home')}
      onrematch={() => (touring ? duel() : prepare())}
      onrivals={() => go('rivals')}
      ontour={touring ? () => enter() : first ? () => go('vuelta') : undefined}
    />
  {:else if screen === 'powers'}
    <Powers onback={() => go('home')} />
  {:else if screen === 'logros'}
    <Logros onback={() => go('home')} />
  {:else if screen === 'options'}
    <Options {go} ontutorial={openTutorial} />
  {:else if screen === 'settings'}
    <Settings onback={() => go('options')} />
  {:else if screen === 'custom'}
    <Custom onback={() => go('options')} />
  {:else if screen === 'rules'}
    <Rules onback={() => go('options')} />
  {/if}
  {#if screen === 'result'}<LogroNotice />{/if}
</div>
