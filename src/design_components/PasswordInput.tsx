import {type ComponentProps, useState} from 'react';

import hideIcon from '../assets/icons/icon-hide.svg';
import showIcon from '../assets/icons/icon-show.svg';
import {Button} from './Button';
import {TextInput} from './TextInput';

type PasswordInputProps = Omit<ComponentProps<typeof TextInput>, 'endElement' | 'type'> & {
  showPasswordLabel: string;
  hidePasswordLabel: string;
  visibilityToggleDisabled?: boolean;
  visible?: boolean;
  onVisibilityChange?: (visible: boolean) => void;
};

export const PasswordInput = ({
  hidePasswordLabel,
  onVisibilityChange,
  showPasswordLabel,
  visibilityToggleDisabled,
  visible,
  ...props
}: PasswordInputProps) => {
  const [internalVisible, setInternalVisible] = useState(false);
  const isVisible = visible ?? internalVisible;
  const isInvalid = props['aria-invalid'] === true || props['aria-invalid'] === 'true';
  const nextVisibility = () => {
    const nextVisible = !isVisible;
    if (visible === undefined) {
      setInternalVisible(nextVisible);
    }
    onVisibilityChange?.(nextVisible);
  };

  return (
    <TextInput
      {...props}
      endElement={
        <Button
          aria-label={isVisible ? hidePasswordLabel : showPasswordLabel}
          aria-pressed={isVisible}
          disabled={props.disabled || visibilityToggleDisabled}
          endIcon={<img alt="" aria-hidden="true" src={isVisible ? hideIcon : showIcon} />}
          onClick={nextVisibility}
          type="button"
          variant="inputAction"
        />
      }
      invalid={isInvalid}
      type={isVisible ? 'text' : 'password'}
    />
  );
};
