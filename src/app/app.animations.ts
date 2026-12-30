import {
  animate,
  query,
  style,
  transition,
  trigger
} from '@angular/animations';

export const routeAnimations = trigger('routeAnimations', [
  transition('* <=> *', [
    query(
      ':enter',
      [
        style({
          opacity: 0,
          transform: 'translate3d(0, 14px, 0) scale(0.992)'
        }),
        animate(
          '420ms cubic-bezier(0.22, 1, 0.36, 1)',
          style({
            opacity: 1,
            transform: 'translate3d(0, 0, 0) scale(1)'
          })
        )
      ],
      { optional: true }
    )
  ])
]);
