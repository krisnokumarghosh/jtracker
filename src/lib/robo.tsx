import { RobotHead } from "robot-heads";
import type { ComponentProps } from "react";

type RobotHeadProps = Partial<ComponentProps<typeof RobotHead>>;

export const RoboHead = ({ size = 22,state="speaking", ...props }: RobotHeadProps = {}) => {
  return (
    <RobotHead
      shape="rectangle"
      state={state}
      color="#e6e6ea"
      trimColor="#2a2c31"
      speed={2}
      antenna={false}
      size={size}
      {...props}
    />
  );
};

export const roboHead = RoboHead;
export default RoboHead;